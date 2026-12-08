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

var measure = WorkshopEngine.Measure(20, 44.08, 0.08).First();
Near(2, measure.Module, "Nearest metric module");
Near(-0.08, measure.Error, "Signed measurement residual");
Require(measure.WithinTolerance, "Tolerance boundary should be included.");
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

    string bad = Path.Combine(folder.FullName, "invalid.gearjob");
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
