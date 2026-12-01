import { describe, expect, it } from "vitest";
import { parseXlsxFirstWorksheet } from "@/lib/unified-import";

function concatBytes(parts: Uint8Array[]): Uint8Array {
  const totalLength = parts.reduce((sum, part) => sum + part.length, 0);
  const result = new Uint8Array(totalLength);
  let offset = 0;
  for (const part of parts) {
    result.set(part, offset);
    offset += part.length;
  }
  return result;
}

function createStoredZip(entries: Array<[string, string]>): Blob {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let localOffset = 0;
  let centralSize = 0;

  for (const [name, value] of entries) {
    const nameBytes = encoder.encode(name);
    const dataBytes = encoder.encode(value);
    const localHeader = new Uint8Array(30);
    const localView = new DataView(localHeader.buffer);
    localView.setUint32(0, 0x04034b50, true);
    localView.setUint16(4, 20, true);
    localView.setUint16(8, 0, true);
    localView.setUint16(10, 0, true);
    localView.setUint32(18, dataBytes.length, true);
    localView.setUint32(22, dataBytes.length, true);
    localView.setUint16(26, nameBytes.length, true);
    localView.setUint16(28, 0, true);
    localParts.push(localHeader, nameBytes, dataBytes);
    localOffset += localHeader.length + nameBytes.length + dataBytes.length;

    const centralHeader = new Uint8Array(46);
    const centralView = new DataView(centralHeader.buffer);
    centralView.setUint32(0, 0x02014b50, true);
    centralView.setUint16(4, 20, true);
    centralView.setUint16(6, 20, true);
    centralView.setUint16(8, 0, true);
    centralView.setUint16(10, 0, true);
    centralView.setUint32(20, dataBytes.length, true);
    centralView.setUint32(24, dataBytes.length, true);
    centralView.setUint16(28, nameBytes.length, true);
    centralView.setUint16(30, 0, true);
    centralView.setUint16(32, 0, true);
    centralView.setUint32(42, localOffset - localHeader.length - nameBytes.length - dataBytes.length, true);
    centralParts.push(centralHeader, nameBytes);
    centralSize += centralHeader.length + nameBytes.length;
  }

  const centralOffset = localOffset;
  const centralBytes = concatBytes(centralParts);
  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(4, 0, true);
  endView.setUint16(6, 0, true);
  endView.setUint16(8, entries.length, true);
  endView.setUint16(10, entries.length, true);
  endView.setUint32(12, centralSize, true);
  endView.setUint32(16, centralOffset, true);
  endView.setUint16(20, 0, true);
  return new Blob([...localParts, centralBytes, end]);
}

describe("XLSX worksheet streaming", () => {
  it("emits worksheet rows across stream boundaries without materializing the full worksheet XML", async () => {
    const workbook = '<?xml version="1.0"?><workbook xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Products" sheetId="1" r:id="rId1"/></sheets></workbook>';
    const relationships = '<Relationships><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>';
    const longComment = "<!--" + "x".repeat(70_000) + "-->";
    const worksheet = '<worksheet><sheetData>' +
      '<row r="1"><c r="A1" t="inlineStr"><is><t>رقم الصنف</t></is></c><c r="B1" t="inlineStr"><is><t>اسم الصنف</t></is></c>' + longComment + '</row>' +
      '<row r="2"><c r="A2" t="inlineStr"><is><t>000125</t></is></c><c r="B2" t="inlineStr"><is><t>دقيق فاخر</t></is></c></row>' +
      '</sheetData></worksheet>';
    const file = createStoredZip([
      ["xl/workbook.xml", workbook],
      ["xl/_rels/workbook.xml.rels", relationships],
      ["xl/worksheets/sheet1.xml", worksheet],
    ]);
    const rows: string[][] = [];
    const result = await parseXlsxFirstWorksheet(file, (row) => { rows.push(row); });
    expect(result.worksheetName).toBe("Products");
    expect(result.worksheetNames).toEqual(["Products"]);
    expect(result.rowCount).toBe(2);
    expect(rows).toEqual([
      ["رقم الصنف", "اسم الصنف"],
      ["000125", "دقيق فاخر"],
    ]);
  });
});
