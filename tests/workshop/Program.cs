using GearCalculator;
using System.Text.Json;

static void Require(bool condition, string message)
{
    if (!condition)
        throw new InvalidOperationException(message);
}

static void Near(double expected, double actual, string message) =>
    Require(Math.Abs(expected - actual) <= Math.Max(1, Math.Abs(expected)) * 1e-10,
        $"{message}. Expected {expected}, observed {actual}.");

Require(!WorkshopEngine.IsValidJob(new WorkshopJob(1, WorkshopKind.ExternalSpur,
    2, 3, 3, 25.688861963808705, null, false)), "Collapsed flank should be blocked.");
Require(WorkshopEngine.IsValidJob(new WorkshopJob(1, WorkshopKind.ExternalSpur,
    2, 3, 3, 25.688860963808705, null, false)), "Nearby valid pair must remain usable.");
try
{
    SpurPair.spurGeometry(double.Epsilon, 20, 40, 20);
    throw new InvalidOperationException("Subnormal module accepted.");
}
catch (ArgumentException) { }

var reference = SpurPair.spurGeometry(2, 20, 40, 20);
Require(reference is { d1: 40, d2: 80, center: 60, ratio: 2 }, "Alpha 1 reference pair.");
Near(1.6351859635714592, reference.contactRatio, "Reference contact ratio");
foreach (var (z1, z2) in new[] { (20.5, 40d), (20d, 40.5) })
{
    try
    {
        SpurPair.spurGeometry(2, z1, z2, 20);
        throw new InvalidOperationException("Accepted fractional teeth.");
    }
    catch (ArgumentException) { }
}

var measure = WorkshopEngine.Measure(20, 44.08, 0.08).First();
Near(2, measure.Module, "Nearest metric module");
Near(-0.08, measure.Error, "Signed measurement residual");
Require(measure.WithinTolerance, "Tolerance boundary should be included.");
Require(WorkshopEngine.Measure(20, 43.92, .08).First().WithinTolerance, "Lower limit.");
Require(!WorkshopEngine.Measure(2000, 100100.00000005, 0).First().WithinTolerance, "Zero tolerance widened.");
Require(!WorkshopEngine.Measure(20, 44.08000000001, .08).First().WithinTolerance, "Upper limit widened.");
Require(WorkshopEngine.Measure(22, 2.4, 0).First().Error == 0, "Phantom measurement error.");
var ties = WorkshopEngine.Measure(20, 7.15, .55).Take(2).ToArray();
Require(ties[0] is { Module: .3, Error: -.55, WithinTolerance: true } &&
    ties[1] is { Module: .35, Error: .55, WithinTolerance: true }, "Unstable tie.");
Require(!WorkshopEngine.Geometry(WorkshopKind.ExternalSpur, 2, 20, 40, 0, 60.00000000001, 2).WithinTolerance,
    "Plan zero tolerance widened.");
var narrow = WorkshopEngine.Plan(WorkshopKind.ExternalSpur, 2, 0, 60, 2, 0, 0, 3, 300, 36);
Require(narrow.Count == 1 && narrow[0] is { Teeth1: 21, Teeth2: 21 }, "Feasible pair displaced by invalid profiles.");
Require(WorkshopEngine.Plan(WorkshopKind.InternalSpur, 2, 0, 19, 40.0/21, 0, 0, 3, 60, 36)[0]
    is { Teeth1: 21, Teeth2: 40, WithinTolerance: true }, "Internal ring treated as external.");
Require(!WorkshopEngine.Measure(20, 44.08, 0.07).First().WithinTolerance,
    "An out-of-tolerance measurement should be flagged.");
Near(2.010869565217391, WorkshopEngine.EstimateModule(21, 46.25), "Unrounded module from a measured outside diameter");

var spur = WorkshopEngine.Plan(WorkshopKind.ExternalSpur, 2, 0, 60, 2, 0, 0, 17, 100);
Require(spur[0] is { Teeth1: 20, Teeth2: 40, WithinTolerance: true }, "External spur exact target.");
Require(spur.Count <= 30 && spur.Skip(1).All(pair => !pair.WithinTolerance), "Tolerances and result cap.");
var unmatched = WorkshopEngine.Plan(WorkshopKind.ExternalSpur, 2, 0, 60.15, 2, 0, 0, 17, 100);
Require(unmatched.Count > 0 && unmatched.All(pair => !pair.WithinTolerance), "Closest out-of-tolerance pairs.");

var ring = WorkshopEngine.Plan(WorkshopKind.InternalSpur, 2, 0, 20, 2, 0, 0, 17, 100);
Require(ring[0] is { Teeth1: 20, Teeth2: 40, WithinTolerance: true }, "Internal spur uses difference of radii.");
Require(ring.All(pair => pair.Teeth2 > pair.Teeth1), "Ring must have more teeth than pinion.");

var helix = WorkshopEngine.Geometry(WorkshopKind.ParallelHelical, 2, 20, 40, 15);
Near(20 / Math.Cos(Math.PI / 12) * 2, helix.PitchDiameter1, "Helical transverse pitch diameter");
Near(60 / Math.Cos(Math.PI / 12), helix.Distance, "Helical nominal center distance");
var bevel = WorkshopEngine.Geometry(WorkshopKind.StraightBevel, 2, 20, 40, 90);
Near(Math.Sqrt(20 * 20 + 40 * 40), bevel.Distance, "90° straight bevel cone distance");
Near(26.56505117707799, bevel.ConeAngle1!.Value, "Straight bevel pinion pitch angle");
Near(90, bevel.ConeAngle1.Value + bevel.ConeAngle2!.Value, "Pitch angles sum to the shaft angle");
var acuteBevel = WorkshopEngine.Geometry(WorkshopKind.StraightBevel, 3, 18, 36, 60);
Near(60, acuteBevel.ConeAngle1!.Value + acuteBevel.ConeAngle2!.Value, "Acute shaft angle");
Near(acuteBevel.Distance, acuteBevel.PitchDiameter2 / (2 * Math.Sin(acuteBevel.ConeAngle2.Value * Math.PI / 180)),
    "Both bevel gears share a cone distance");

var folder = Directory.CreateTempSubdirectory("gear-workshop-");
try
{
    var measurement = new WorkshopJob(1, WorkshopKind.ExternalSpur, 2, 20, null, 20, null, false, 44.08, 0.08);
    var pair = new WorkshopJob(1, WorkshopKind.ParallelHelical, 2, 20, 40, 20, 15, true,
        TargetDistance: 62.12, TargetRatio: 2, DistanceTolerance: 0.01, RatioTolerance: 0);
    string path = Path.Combine(folder.FullName, "sample.gearjob");
    var shifted = new WorkshopJob(2, WorkshopKind.ExternalSpur, 2, 20, 40, 20, null, false,
        ProfileShift: .2, Backlash: .1);
    WorkshopEngine.WriteJob(path, shifted);
    Require(WorkshopEngine.ReadJob(path) == shifted, "V2 round trip.");
    Require(!WorkshopEngine.IsValidJob(shifted with { Version = 1 }), "V1 cannot ignore adjustments.");
    Require(!WorkshopEngine.IsValidJob(shifted with { Kind = WorkshopKind.InternalSpur }), "Unsupported shift.");
    Require(!WorkshopEngine.IsValidJob(shifted with { Backlash = -1 }), "Negative backlash.");
    var wheel = WorkshopEngine.GearForJob(shifted, true)!;
    Require(wheel is { ProfileShift: -.2, Backlash: .1 }, "Wheel correction.");
    var singleWheel = WorkshopEngine.FromSingleGear(wheel);
    WorkshopEngine.WriteJob(path, singleWheel);
    Require(WorkshopEngine.ReadJob(path) == singleWheel, "Single V2 round trip.");
    var adjustedPlan = WorkshopEngine.Plan(WorkshopKind.ExternalSpur, 2, 0, 60, 2, 0, 0, 3, 80, 20, .2, .1);
    Require(adjustedPlan[0] is { Teeth1: 20, Teeth2: 40, WithinTolerance: true } &&
        adjustedPlan.All(p => WorkshopEngine.IsValidJob(shifted with { Teeth1 = p.Teeth1, Teeth2 = p.Teeth2 })),
        "Adjusted planner must allow both profiles.");
    WorkshopEngine.WriteJob(path, measurement);
    Require(WorkshopEngine.ReadJob(path) == measurement, "Measured job round trip.");
    WorkshopEngine.WriteJob(path, pair);
    Require(WorkshopEngine.ReadJob(path) == pair, "Pair job atomic replacement.");
    Require(WorkshopEngine.GearForJob(pair) is { Type: GearType.Helical, Teeth: 20, HelixAngle: 15 },
        "Right-hand helical pinion import.");
    Require(WorkshopEngine.GearForJob(pair, second: true) is { Type: GearType.Helical, Teeth: 40, HelixAngle: -15 },
        "Left-hand helical wheel import.");
    Require(WorkshopEngine.GearForJob(pair with { PinionRightHand = false })?.HelixAngle == -15,
        "Left-hand helical pinion import.");

    var ringJob = new WorkshopJob(1, WorkshopKind.InternalSpur, 2, 20, 40, 20, null, false);
    Require(WorkshopEngine.GearForJob(ringJob) is { Type: GearType.Spur, Teeth: 20 }, "External pinion import.");
    Require(WorkshopEngine.GearForJob(ringJob, second: true) is { Type: GearType.Internal, Teeth: 40 }, "Internal ring import.");
    var bevelJob = new WorkshopJob(1, WorkshopKind.StraightBevel, 2, 20, 40, 20, 90, false);
    var bevelPinion = WorkshopEngine.GearForJob(bevelJob)!;
    var bevelWheel = WorkshopEngine.GearForJob(bevelJob, second: true)!;
    Require(bevelPinion.Type == GearType.Bevel && bevelWheel.Type == GearType.Bevel, "Bevel pair import types.");
    Near(bevel.ConeAngle1!.Value, bevelPinion.BevelPitchAngle, "Pinion computed pitch cone angle");
    Near(bevel.ConeAngle2!.Value, bevelWheel.BevelPitchAngle, "Wheel computed pitch cone angle");

    GearInput[] designs =
    [
        new(GearType.Spur, 2.000000000000001, 20, Width: 7.875, Bore: 12.125, KeywayWidth: 3, KeywayDepth: 2),
        new(GearType.Helical, 2, 20, Width: 15, Bore: 12, KeywayWidth: 3.5, KeywayDepth: 1.25, HelixAngle: -25, PressureAngle: 22.5),
        new(GearType.Internal, 2, 40, Width: 12, HelixAngle: -15, PipeDiameter: 100, PressureAngle: 25),
        new(GearType.Bevel, 2, 24, Width: 10, Bore: 12, KeywayWidth: 3, KeywayDepth: 2, BevelPitchAngle: 37.15)
    ];
    string designPath = Path.Combine(folder.FullName, "single.gearjob");
    foreach (GearInput design in designs)
    {
        WorkshopJob single = WorkshopEngine.FromSingleGear(design);
        Require(WorkshopEngine.IsValidJob(single), "Valid single-gear payload.");
        WorkshopEngine.WriteJob(designPath, single);
        WorkshopJob opened = WorkshopEngine.ReadJob(designPath);
        Require(WorkshopEngine.GearForJob(opened) == design && WorkshopEngine.GearForJob(opened, second: true) is null,
            $"Complete single-gear input round trip for {design.Type}.");
        Require(!WorkshopEngine.IsValidJob(opened with { Module = 3 }), "Envelope mismatch rejected.");
    }
    var invalidDesign = WorkshopEngine.FromSingleGear(designs[0] with { Bore = 200 });
    Require(!WorkshopEngine.IsValidJob(invalidDesign), "Invalid mechanical clearances rejected.");
    try
    {
        WorkshopEngine.WriteJob(path, pair with { Module = 10_001 });
        throw new InvalidOperationException("Invalid job was written.");
    }
    catch (InvalidDataException)
    {
        Require(WorkshopEngine.ReadJob(path) == pair, "Rejected write must preserve the valid job.");
        Require(!Directory.EnumerateFiles(folder.FullName, "*.tmp").Any(), "Temporary file must be removed.");
    }

    var overlap = new WorkshopJob(1, WorkshopKind.ExternalSpur, 2, 20, 4, 42, null, false);
    Require(!WorkshopEngine.IsValidJob(overlap), "Second gear cannot be drawn.");
    Require(!WorkshopEngine.IsValidJob(overlap with { Teeth1 = 4, Teeth2 = 20 }), "First gear cannot be drawn.");
    Require(!WorkshopEngine.IsValidJob(measurement with { MeasurementTolerance = 1_000_001 }),
        "Measurement precision limits must match the app.");
    string bad = Path.Combine(folder.FullName, "invalid.gearjob");
    foreach (string fields in new[] {
        "\"Kind\":\"ExternalSpur\",\"Module\":4",
        "\"Kind\":\"ExternalSpur,InternalSpur\",\"Teeth2\":40",
        "\"Kind\":\"ExternalSpur\",\"MeasuredDiameter\":44,\"MeasurementTolerance\":1e-500",
        "\"Kind\":\"ExternalSpur\",\"MeasuredDiameter\":5e-324,\"MeasurementTolerance\":0",
        "\"Kind\":\"ExternalSpur\",\"SingleGear\":{\"Type\":\"Spur,Helical\",\"Module\":2,\"Teeth\":20}"
    })
    {
        File.WriteAllText(bad, "{\"Version\":1,\"Module\":2,\"Teeth1\":20,\"PressureAngle\":20," + fields + "}");
        try
        {
            WorkshopEngine.ReadJob(bad);
            throw new InvalidOperationException("Malformed job accepted: " + fields);
        }
        catch (Exception ex) when (ex is JsonException or InvalidDataException) { }
    }
    File.WriteAllText(bad, """{"Version":1,"Kind":"ExternalSpur","Module":2,"Teeth1":20,"Teeth2":4,"PressureAngle":42}""");
    try
    {
        WorkshopEngine.ReadJob(bad);
        throw new InvalidOperationException("Overlapping gear accepted.");
    }
    catch (InvalidDataException) { }
    File.WriteAllText(bad, """{"Version":1,"Module":2,"Teeth1":20,"PressureAngle":20}""");
    try
    {
        WorkshopEngine.ReadJob(bad);
        throw new InvalidOperationException("Incomplete record accepted.");
    }
    catch (JsonException) { }
}
finally
{
    folder.Delete(recursive: true);
}

Console.WriteLine("Workshop measurement, all pair arrangements, tolerances, and job persistence passed.");

// Optional fixtures from tests/export-jobs.js, generated by the actual web or APK assets.
if (args.Length == 1)
{
    string source = args[0];
    var pairs = JsonSerializer.Deserialize<JsonElement[]>(File.ReadAllText(Path.Combine(source, "expected.json")))!;
    foreach (var item in pairs)
    {
        double Get(string name) => item.GetProperty(name).GetDouble();
        var job = WorkshopEngine.ReadJob(Path.Combine(source, item.GetProperty("file").GetString()!));
        var geometry = WorkshopEngine.Geometry(job.Kind, job.Module, job.Teeth1, job.Teeth2!.Value, 0);
        Near(Get("ratio"), geometry.Ratio, "Ratio");
        Near(Get("center"), geometry.Distance, "Center");
        foreach (int i in new[] { 1, 2 })
        {
            var gear = GearEngine.Calculate(WorkshopEngine.GearForJob(job, i == 2)!);
            Near(Get("teeth" + i), gear.Teeth, "Count");
            Near(Get("angle"), gear.NormalPressureAngle, "Pressure angle");
            Near(Get("d" + i), gear.PitchDiameter, "Pitch diameter");
            Near(Get("da" + i), gear.OuterDiameter, "Outside diameter");
            Near(Get("df" + i), gear.RootDiameter, "Root diameter");
            Near(Get("db" + i), gear.BaseDiameter, "Base diameter");
            Near(Get("pitch"), gear.Pitch, "Circular pitch");
            Require(gear.UndercutRisk == item.GetProperty("undercutGears").EnumerateArray().Any(v => v.GetInt32() == i),
                "Undercut advice differs.");
        }
    }
    var measured = WorkshopEngine.ReadJob(Path.Combine(source, "measurement.gearjob"));
    Require(measured is { Teeth1: 20, Module: 2, PressureAngle: 20, MeasuredDiameter: 44.08, MeasurementTolerance: 0.08 },
        "Measurement import mismatch.");
    Console.WriteLine($"{pairs.Length} pairs and one measured gear matched the Windows engine.");
}
