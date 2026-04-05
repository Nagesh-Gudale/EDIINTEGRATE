import { TreeNode } from "@/components/EDITreeView";
import { ParsedEDI } from "@/lib/edi-parser";

/**
 * Recursively maps the backend's "Business JSON" into the TreeNode[] structure.
 */
export function mapToTreeView(data: any, path: string = "root", parentLoop: string = "0000"): TreeNode[] {
  if (!data || typeof data !== "object" || data === null) return [];

  // 1. Handle Wrapper (Some parsers wrap in x12simple)
  if (!Array.isArray(data) && data.x12simple) {
    return mapToTreeView(data.x12simple, path, parentLoop);
  }

  // 2. Handle Arrays (Recurse over each item)
  if (Array.isArray(data)) {
    return data.flatMap((item, idx) => mapToTreeView(item, `${path}-${idx}`, parentLoop));
  }

  // 3. Handle Fallback "segments" list
  if (data.segments && Array.isArray(data.segments)) {
    return data.segments.map((seg: any, idx: number) => ({
      id: `${path}-seg-${idx}`,
      segId: seg.segment_id,
      label: seg.segment_id,
      type: 'segment',
      loopId: parentLoop,
      parentLoopId: parentLoop,
      rawContent: `${seg.segment_id} * ${Array.isArray(seg.elements) ? seg.elements.flat().join(' * ') : ''} ~`
    }));
  }

  // 4. Handle Objects (Iterate over keys)
  return Object.entries(data).map(([key, value], idx) => {
    // Extract Segment ID from key (e.g. "Payer Name (N102)" -> N102)
    const idMatch = key.match(/\(([^)]+)\)/);
    let id = idMatch ? idMatch[1].replace('_LOOP', '') : key.substring(0, 5).trim().toUpperCase();
    const label = idMatch ? key.replace(` (${idMatch[1]})`, "").trim() : key;
    const uniqueId = `${path}-${id}-${idx}`;

    // Based on Business Translator: Arrays/keys with _LOOP are loops, dicts are segments
    const isLoop = key.toLowerCase().includes('_loop') || Array.isArray(value);
    
    const node: TreeNode = {
      id: uniqueId,
      segId: id,
      label: label.toUpperCase(),
      type: isLoop ? 'loop' : 'segment',
      loopId: isLoop ? id : parentLoop,
      parentLoopId: parentLoop
    };

    if (typeof value === "string") {
      node.value = value;
      node.rawContent = `${id} * ${value} ~`;
    } else if (Array.isArray(value)) {
      // Loop: Map contents (segments/sub-loops)
      node.children = value.flatMap((item, cIdx) => mapToTreeView(item, `${uniqueId}-${cIdx}`, isLoop ? id : parentLoop));
    } else if (typeof value === "object" && value !== null) {
      // Check if this is a segment dictionary (all values are strings/numbers)
      const childValues = Object.values(value);
      const isSegmentLeaf = childValues.every(v => typeof v === 'string' || typeof v === 'number');

      if (isSegmentLeaf) {
        // It's a segment: Concatenate elements for display
        node.rawContent = `${id} * ${childValues.join(' * ')} ~`;
      } else {
        // It's a nested object (fallback): Recurse
        node.children = mapToTreeView(value, uniqueId, isLoop ? id : parentLoop);
      }
    }

    return node;
  });
}

/**
 * Extracts key fields from the backend's summary and parsed data to satisfy the legacy ParsedEDI interface.
 */
export function mapToParsedEDI(apiResponse: any): ParsedEDI {
  const { summary, parsed_data } = apiResponse;
  
  // Initialize with empty structure
  const result: ParsedEDI = {
    claimSummary: {},
    billingProvider: {},
    subscriber: {},
    serviceLines: [],
    loopSummary: [],
    rawSegments: [],
  };

  // 1. Map Summary Data (if available)
  if (summary && summary.data && Array.isArray(summary.data)) {
    const mainData = summary.data[0] || {};
    
    // 837 Mapping
    if (summary.type.includes("837")) {
        result.claimSummary = {
            claimId: mainData["Claim ID"] || mainData["Patient Control Number"],
            chargeAmount: mainData["Total Billed"] || mainData["Total Charge"],
            serviceDates: mainData["Service Date"] || mainData["DTP472"]
        };
        result.serviceLines = summary.data
            .filter((item: any) => item["Line #"] || item["Procedure"] || item["Procedure Code"])
            .map((line: any) => ({
                lineNumber: line["Line #"] || "1",
                procedureCode: line["Procedure"] || line["Procedure Code"],
                chargeAmount: line["Billed"] || line["Line Charge"],
                units: line["Units"]
            }));
    } 
    // 834 Mapping
    else if (summary.type.includes("834")) {
        result.subscriber = {
            name: mainData["Member Name"],
            id: mainData["Subscriber ID"]
        };
    }
    // 835 Mapping
    else if (summary.type.includes("835")) {
      result.claimSummary = {
        claimId: mainData["Claim ID"],
        chargeAmount: mainData["Total Billed"],
      };
    }
  }

  // 2. Map Loop Summary (Structural Overview)
  // Ensure we use the Business JSON root for loop summary
  const root = (parsed_data?.x12simple?.[0]) || (parsed_data?.["Interchange Control Header (ISA_LOOP)"] ? parsed_data : parsed_data?.[Object.keys(parsed_data)[0]]?.[0]);
  if (root) {
      const loops = Object.keys(root);
      result.loopSummary = loops.map(loopKey => {
          const idMatch = loopKey.match(/\(([^)]+)\)/);
          const id = idMatch ? idMatch[1] : loopKey;
          const label = idMatch ? loopKey.replace(` (${id})`, "") : loopKey;
          return {
              id,
              label,
              present: true,
              count: 1,
              details: []
          };
      });
  }

  return result;
}
