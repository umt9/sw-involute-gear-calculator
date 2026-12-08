using System;
using System.Globalization;
using System.IO;
using System.Text;

namespace GearCalculator;

public static class SpurDxf
{
    public static void Write(string path, GearData gear)
    {
        if (gear.Type != GearType.Spur || gear.SpurProfile is not SpurProfile profile)
            throw new ArgumentException("DXF export requires an external spur profile.", nameof(gear));

        string destination = Path.GetFullPath(path);
        string temporary = Path.Combine(Path.GetDirectoryName(destination)!, $".{Guid.NewGuid():N}.dxf.tmp");
        try
        {
            using (var stream = new FileStream(temporary, FileMode.CreateNew, FileAccess.Write))
            using (var writer = new StreamWriter(stream, Encoding.ASCII) { NewLine = "\r\n" })
                WriteDocument(writer, profile);
            File.Move(temporary, destination, overwrite: true);
        }
        finally
        {
            File.Delete(temporary);
        }
    }

    private static void WriteDocument(TextWriter writer, SpurProfile profile)
    {
        const string modelRecord = "20";
        const string paperRecord = "21";
        const string modelSpace = "*Model_Space";
        const string paperSpace = "*Paper_Space";
        const string blockRecordTable = "10";

        void Pair(int code, string value)
        {
            writer.WriteLine(code.ToString(CultureInfo.InvariantCulture));
            writer.WriteLine(value);
        }
        void Tags(params (int Code, string Value)[] pairs)
        {
            foreach (var (code, value) in pairs) Pair(code, value);
        }
        void Section(string name) => Tags((0, "SECTION"), (2, name));
        void EndSection() => Pair(0, "ENDSEC");
        void Table(string name, string handle, string entries) =>
            Tags((0, "TABLE"), (2, name), (5, handle), (330, "0"), (100, "AcDbSymbolTable"), (70, entries));
        void EndTable() => Pair(0, "ENDTAB");
        void EmptyTable(string name, string handle)
        {
            Table(name, handle, "0");
            EndTable();
        }
        void Record(string kind, string handle, string owner, string subclass, string name) =>
            Tags((0, kind), (5, handle), (330, owner), (100, "AcDbSymbolTableRecord"), (100, subclass), (2, name));
        void LineType(string name, string handle)
        {
            Record("LTYPE", handle, "9", "AcDbLinetypeTableRecord", name);
            Tags((70, "0"), (3, name), (72, "65"), (73, "0"), (40, "0.0"));
        }
        void Block(string name, string owner, string begin, string end)
        {
            Tags((0, "BLOCK"), (5, begin), (330, owner), (100, "AcDbEntity"), (8, "0"),
                (100, "AcDbBlockBegin"), (2, name), (70, "0"), (10, "0.0"), (20, "0.0"),
                (30, "0.0"), (3, name), (1, ""),
                (0, "ENDBLK"), (5, end), (330, owner), (100, "AcDbEntity"), (8, "0"), (100, "AcDbBlockEnd"));
        }

        Section("HEADER");
        Tags((9, "$ACADVER"), (1, "AC1015"), (9, "$HANDSEED"), (5, "200"),
            (9, "$INSUNITS"), (70, "4"), (9, "$MEASUREMENT"), (70, "1"));
        EndSection();

        Section("CLASSES");
        EndSection();

        Section("TABLES");
        EmptyTable("VPORT", "8");
        Table("LTYPE", "9", "3");
        LineType("BYBLOCK", "30");
        LineType("BYLAYER", "31");
        LineType("CONTINUOUS", "32");
        EndTable();
        Table("LAYER", "A", "1");
        Record("LAYER", "33", "A", "AcDbLayerTableRecord", "0");
        Tags((70, "0"), (62, "7"), (6, "CONTINUOUS"), (290, "1"), (370, "-3"));
        EndTable();
        Table("STYLE", "B", "1");
        Record("STYLE", "34", "B", "AcDbTextStyleTableRecord", "STANDARD");
        Tags((70, "0"), (40, "0.0"), (41, "1.0"), (50, "0.0"), (71, "0"), (42, "2.5"), (3, "txt"), (4, ""));
        EndTable();
        EmptyTable("VIEW", "C");
        EmptyTable("UCS", "D");
        Table("APPID", "E", "1");
        Record("APPID", "35", "E", "AcDbRegAppTableRecord", "ACAD");
        Pair(70, "0");
        EndTable();
        Table("DIMSTYLE", "F", "1");
        Tags((100, "AcDbDimStyleTable"), (0, "DIMSTYLE"), (105, "36"), (330, "F"),
            (100, "AcDbSymbolTableRecord"), (100, "AcDbDimStyleTableRecord"), (2, "STANDARD"), (70, "0"), (340, "34"));
        EndTable();
        Table("BLOCK_RECORD", blockRecordTable, "2");
        Record("BLOCK_RECORD", modelRecord, blockRecordTable, "AcDbBlockTableRecord", modelSpace);
        Tags((70, "4"), (280, "1"), (281, "0"));
        Record("BLOCK_RECORD", paperRecord, blockRecordTable, "AcDbBlockTableRecord", paperSpace);
        Tags((70, "4"), (280, "1"), (281, "0"));
        EndTable();
        EndSection();

        Section("BLOCKS");
        Block(modelSpace, modelRecord, "22", "23");
        Block(paperSpace, paperRecord, "24", "25");
        EndSection();

        Section("ENTITIES");
        Pair(999, "EXTERNAL SPUR OUTLINE, CAD REFERENCE ONLY; NO BORE, KEYWAY OR CUTTER FILLET");
        Pair(999, $"MAX CHORD ERROR {profile.ChordTolerance.ToString("G17", CultureInfo.InvariantCulture)} MM");
        Tags((0, "LWPOLYLINE"), (5, "100"), (330, modelRecord), (100, "AcDbEntity"), (8, "0"),
            (100, "AcDbPolyline"), (90, profile.Outline.Count.ToString(CultureInfo.InvariantCulture)), (70, "1"));
        foreach (GearPoint point in profile.Outline)
        {
            Pair(10, point.X.ToString("G17", CultureInfo.InvariantCulture));
            Pair(20, point.Y.ToString("G17", CultureInfo.InvariantCulture));
        }
        EndSection();

        Section("OBJECTS");
        Tags((0, "DICTIONARY"), (5, "40"), (330, "0"), (100, "AcDbDictionary"), (281, "1"),
            (3, "ACAD_GROUP"), (350, "41"),
            (0, "DICTIONARY"), (5, "41"), (330, "40"), (100, "AcDbDictionary"), (281, "1"));
        EndSection();
        Pair(0, "EOF");
    }
}
