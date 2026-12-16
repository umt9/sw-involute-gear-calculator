using System.Globalization;
using GearCalculator;

const double degrees = Math.PI / 180;
var standard = new GearInput(GearType.Spur, 2, 20);
foreach (double shift in new[] { -.2, 0, .2 })
{
    var data = GearEngine.Calculate(standard with { ProfileShift = shift, Backlash = .1 });
    var flank = data.SpurProfile!;
    Near(44 + 4 * shift, data.OuterDiameter);
    Near(35 + 4 * shift, data.RootDiameter);
    double thickness = Math.PI + 4 * shift * Math.Tan(20 * degrees) - .05;
    Near(thickness, data.ToothThickness);
    // Independently recover the pitch tooth width from the flank rotation.
    Near(thickness, data.PitchDiameter * (-flank.LowerFlankBaseAngle - Math.Tan(20 * degrees) + 20 * degrees));
    foreach (GearPoint pt in flank.LeftFlank)
    {
        double radius = Math.Sqrt(pt.X * pt.X + pt.Y * pt.Y);
        double phi = Math.Acos(Math.Min(1, data.BaseRadius / radius));
        Near(Math.Atan2(pt.Y, pt.X), flank.LowerFlankBaseAngle + Math.Tan(phi) - phi);
    }
    Near(data.OuterDiameter, 2 * flank.Outline.Max(p => Math.Sqrt(p.X * p.X + p.Y * p.Y)));
    Near(data.RootDiameter, 2 * flank.Outline.Min(p => Math.Sqrt(p.X * p.X + p.Y * p.Y)));
}
Reject(() => GearEngine.Calculate(standard with { ProfileShift = -.5, Bore = 34 }));
Reject(() => GearEngine.Calculate(standard with { Type = GearType.Helical, ProfileShift = .1 }));
Reject(() => GearEngine.Calculate(standard with { Backlash = double.NaN }));
GearData spur = GearEngine.Calculate(standard);
Near(40, spur.PitchDiameter);
Near(44, spur.OuterDiameter);
Near(35, spur.RootDiameter);
Near(37.58770483143634, spur.BaseDiameter);
Near(0, spur.T1!.Value);
Near(Math.Sqrt(Math.Pow(22 / spur.BaseRadius, 2) - 1), spur.T2!.Value);
Check(!spur.UndercutRisk, "20 teeth at 20° should clear the rack undercut threshold.");
Check(!GearEngine.Calculate(standard with { Teeth = 8, PressureAngle = 30 }).UndercutRisk,
    "The exact 30° limit must agree with the web calculator.");
foreach (string invalid in new[] { "", " ", "10.000", "20.0", "1,000", "20,5", "+20", "2e1", "2", "2001" })
    Check(!GearNumbers.TryReadTeeth(invalid, 2000, out _), $"Ambiguous count accepted: {invalid}");
Check(GearNumbers.TryReadTeeth(" 2000 ", 2000, out int count) && count == 2000, "Upper tooth count.");
Check(GearNumbers.TryReadTeeth("003", 2000, out count) && count == 3, "Lower tooth count.");
foreach (string malformed in new[] { "1e-400", "1e400", "3,", "3.", "1.2.3", "", "NaN", "∞" })
    Check(!GearNumbers.TryRead(malformed, out _), $"Invalid decimal accepted: {malformed}");
Check(GearNumbers.TryRead("−2,5", out double negative) && negative == -2.5, "Turkish decimal input");
Check(GearNumbers.TryRead("0e-30", out double zero) && zero == 0, "Zero");
Check(GearNumbers.Display(0.0001 / 2002, System.Globalization.CultureInfo.InvariantCulture) != "0", "Nonzero estimate");
var undercut = GearEngine.Calculate(standard with { Teeth = 12 });
Check(undercut.UndercutRisk, "12 teeth at 20° should flag rack undercut risk.");
var high = GearEngine.Calculate(standard with { Teeth = 60 });
Check(high.T1!.Value > 0, "A root above the base circle must truncate the involute.");
Near(high.RootDiameter / 2, Radius(high.SpurProfile!.LeftFlank[0]));
foreach (var gear in new[] { spur, undercut, high, GearEngine.Calculate(standard with { Module = 0.001, Teeth = 200 }) })
    ValidateProfile(gear);

GearData helical = GearEngine.Calculate(new GearInput(GearType.Helical, 3, 12, HelixAngle: -30));
Near(41.569219381653056, helical.PitchDiameter);
Near(22.795877258858475, helical.TransversePressureAngle);
Near(3 * Math.PI, helical.Pitch);
Near(3 * Math.PI / Math.Cos(30 * degrees), helical.TransversePitch);
Near(helical.PitchDiameter * Math.Cos(helical.TransversePressureAngle * degrees), helical.BaseDiameter);
Check(helical.T1 is null && helical.SpurProfile is null, "Only external spur gears have reference profiles.");

double bevelAngle = Math.Atan(0.5) / degrees;
GearData bevel = GearEngine.Calculate(new GearInput(GearType.Bevel, 3, 20, BevelPitchAngle: bevelAngle));
Near(65.36656314599949, bevel.OuterDiameter);
Near(53.29179606750063, bevel.RootDiameter);
Check(bevel.SpurProfile is null, "Bevel dimensions must not create a planar spur profile.");
GearData ring = GearEngine.Calculate(new GearInput(GearType.Internal, 2, 40, PipeDiameter: 100));
Near(76, ring.OuterDiameter);
Near(85, ring.RootDiameter);
Near(spur.BaseDiameter, GearEngine.Calculate(2, 20, 0, 0, 0, 0, 0, 0, "Düz Dişli").BaseDiameter);

Reject(() => GearEngine.Calculate(standard with { Module = double.NaN }));
Reject(() => GearEngine.Calculate(standard with { Width = double.PositiveInfinity }));
Reject(() => GearEngine.Calculate(standard with { Teeth = 2 }));
Reject(() => GearEngine.Calculate(standard with { PressureAngle = 45 }));
Reject(() => GearEngine.Calculate(standard with { HelixAngle = 90 }));
Reject(() => GearEngine.Calculate(standard with { Teeth = 4, PressureAngle = 42 }));
Reject(() => GearEngine.Calculate(standard with { Bore = 35 }));
Reject(() => GearEngine.Calculate(standard with { Bore = 36 }));
Near(34.99, GearEngine.Calculate(standard with { Bore = 34.99 }).Bore);
Reject(() => GearEngine.Calculate(standard with { Bore = 20, KeywayWidth = 10, KeywayDepth = 10 }));
Reject(() => GearEngine.Calculate(new GearInput(GearType.Internal, 2, 40, PipeDiameter: 80)));
Reject(() => GearEngine.Calculate(new GearInput(GearType.Bevel, 2, 20, BevelPitchAngle: 0)));
Reject(() => GearEngine.Calculate(2, 20.5, 0, 0, 0, 0, 0, 0, "Spur Gear"));

string testDirectory = Directory.CreateTempSubdirectory("gear-dxf-").FullName;
string path = Path.Combine(testDirectory, "outline.dxf");
try
{
    Reject(() => SpurDxf.Write(path, helical));
    Check(!File.Exists(path), "Unsupported gear must not create a DXF.");
    CultureInfo.CurrentCulture = CultureInfo.GetCultureInfo("tr-TR");
    SpurDxf.Write(path, spur);
    var lines = File.ReadAllLines(path);
    Check(lines.Length % 2 == 0, "Every DXF group must have a value.");
    var groups = lines.Chunk(2).Select(v => (Code: v[0], Value: v[1])).ToList();
    string[] sections = groups.Select((v, i) => (v, i)).Where(tag => tag.v == ("0", "SECTION"))
        .Select(tag => groups[tag.i + 1].Value).ToArray();
    Check(sections.SequenceEqual(new[] { "HEADER", "CLASSES", "TABLES", "BLOCKS", "ENTITIES", "OBJECTS" }),
        "R2000 document sections must be present in standard order.");
    int version = groups.IndexOf(("9", "$ACADVER"));
    Check(version >= 0 && groups[version + 1] == ("1", "AC1015"), "Expected R2000 DXF.");
    string[] handles = groups.Where(v => v.Code is "5" or "105").Select(v => v.Value).ToArray();
    Check(handles.Distinct().Count() == handles.Length, "DXF handles must be unique.");
    Check(groups.Where(v => v.Code is "330" or "340" or "350").All(v => v.Value == "0" || handles.Contains(v.Value)),
        "Entity, style and dictionary references must identify defined handles.");
    int units = groups.IndexOf(("9", "$INSUNITS"));
    Check(units >= 0 && groups[units + 1] == ("70", "4"), "DXF units must be millimeters.");
    int entity = groups.IndexOf(("0", "LWPOLYLINE"));
    Check(entity >= 0 && groups.LastIndexOf(("0", "LWPOLYLINE")) == entity, "Expected one LWPOLYLINE.");
    var outline = spur.SpurProfile!.Outline;
    var fields = groups.Skip(entity + 1).TakeWhile(v => v.Code != "0").ToArray();
    int modelHandle = groups.IndexOf(("0", "BLOCK_RECORD")) + 1;
    Check(modelHandle > 0 && groups[modelHandle].Code == "5" && groups[modelHandle + 4] == ("2", "*Model_Space") &&
        fields.Contains(("330", groups[modelHandle].Value)), "Polyline must belong to the model-space block record.");
    Check(fields.Contains(("70", "1")), "Polyline must carry the closed flag.");
    Check(fields.Contains(("90", outline.Count.ToString(CultureInfo.InvariantCulture))), "Vertex count must match.");
    double[] xs = fields.Where(v => v.Code == "10").Select(v => double.Parse(v.Value, CultureInfo.InvariantCulture)).ToArray();
    double[] ys = fields.Where(v => v.Code == "20").Select(v => double.Parse(v.Value, CultureInfo.InvariantCulture)).ToArray();
    Check(xs.Length == outline.Count && ys.Length == outline.Count, "DXF coordinates must match the outline.");
    for (int i = 0; i < outline.Count; i++) Check(outline[i] == new GearPoint(xs[i], ys[i]), "DXF round-trip altered a coordinate.");
    Check(groups[^1] == ("0", "EOF"), "DXF must end with EOF.");
    Reject(() => SpurDxf.Write(path, helical));
    Check(File.ReadAllLines(path).SequenceEqual(lines), "An unsupported export must preserve the existing file.");
    if (OperatingSystem.IsWindows())
    {
        using var locked = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.Read);
        try
        {
            SpurDxf.Write(path, high);
            throw new Exception("Replacing a locked file should fail.");
        }
        catch (Exception error) when (error is IOException or UnauthorizedAccessException)
        {
            Check(File.ReadAllLines(path).SequenceEqual(lines), "A failed replacement must preserve the existing file.");
        }
    }
    Check(!Directory.EnumerateFiles(testDirectory, "*.tmp").Any(), "Export should clean up temporary files.");
}
finally
{
    if (File.Exists(path)) File.Delete(path);
    Directory.Delete(testDirectory);
}
Console.WriteLine("Desktop gear geometry and DXF checks passed.");

static void ValidateProfile(GearData gear)
{
    SpurProfile profile = gear.SpurProfile!;
    int teeth = (int)gear.Teeth;
    double halfToothPitchAngle = Math.PI / (2 * teeth);
    double alpha = gear.NormalPressureAngle * Math.PI / 180;
    Near(halfToothPitchAngle, profile.UpperFlankBaseAngle - (Math.Tan(alpha) - alpha));
    Near(-profile.UpperFlankBaseAngle, profile.LowerFlankBaseAngle);
    Near(gear.OuterDiameter / 2, Radius(profile.LeftFlank[^1]));
    Near(Math.Max(gear.RootDiameter, gear.BaseDiameter) / 2, Radius(profile.LeftFlank[0]));
    Near(gear.RootDiameter / 2, profile.Outline.Min(Radius));
    Near(gear.OuterDiameter / 2, profile.Outline.Max(Radius));
    Check(profile.Outline.Count % teeth == 0, "Each tooth must have the same vertex count.");

    double accumulatedAngle = 0;
    var path = profile.Outline;
    for (int i = 0; i < path.Count; i++)
    {
        GearPoint a = path[i];
        GearPoint b = path[(i + 1) % path.Count];
        double delta = Math.Atan2(a.X * b.Y - a.Y * b.X, a.X * b.X + a.Y * b.Y);
        Check(double.IsFinite(a.X) && double.IsFinite(a.Y) && a != b, "Vertices must be finite and consecutive distinct.");
        Check(delta >= -1e-12 && delta <= Math.PI / teeth + 1e-12, "Boundary must occupy successive angular sectors.");
        accumulatedAngle += delta;
    }
    Near(2 * Math.PI, accumulatedAngle);
    for (int i = 0; i < profile.LeftFlank.Count; i++)
    {
        GearPoint left = profile.LeftFlank[i];
        GearPoint right = profile.RightFlank[i];
        Near(left.X, right.X);
        Near(left.Y, -right.Y);
        if (i == 0) continue;

        double t = profile.T1 + (profile.T2 - profile.T1) * (i - 0.5) / (profile.LeftFlank.Count - 1);
        double r = gear.BaseRadius * Math.Sqrt(1 + t * t);
        double theta = profile.LowerFlankBaseAngle + t - Math.Atan(t);
        GearPoint previous = profile.LeftFlank[i - 1];
        double midpointError = double.Hypot(r * Math.Cos(theta) - (previous.X + left.X) / 2,
            r * Math.Sin(theta) - (previous.Y + left.Y) / 2);
        Check(midpointError <= profile.ChordTolerance, "Involute interpolation exceeded the chord tolerance.");
    }
}

static double Radius(GearPoint point) => double.Hypot(point.X, point.Y);

static void Near(double expected, double actual) =>
    Check(Math.Abs(expected - actual) < 1e-9, $"Expected {expected}, got {actual}.");

static void Check(bool condition, string message)
{
    if (!condition) throw new Exception(message);
}

static void Reject(Action action)
{
    try { action(); }
    catch (ArgumentException) { return; }
    throw new Exception("Expected invalid input to be rejected.");
}
