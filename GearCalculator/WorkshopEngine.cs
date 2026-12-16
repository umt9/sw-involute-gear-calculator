using System.Buffers;
using System.IO;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace GearCalculator;

internal enum WorkshopKind { ExternalSpur, InternalSpur, ParallelHelical, StraightBevel }

internal sealed record ModuleCandidate(double Module, double Diameter, double Error, bool WithinTolerance);

internal readonly record struct PairCandidate(
    int Teeth1, int Teeth2, double Ratio, double Distance, double RatioError, double DistanceError,
    double PitchDiameter1, double PitchDiameter2, double? ConeAngle1, double? ConeAngle2, bool WithinTolerance);

internal sealed record WorkshopJob(
    [property: JsonRequired] int Version, [property: JsonRequired] WorkshopKind Kind,
    [property: JsonRequired] double Module, [property: JsonRequired] int Teeth1,
    int? Teeth2, [property: JsonRequired] double PressureAngle, double? ArrangementAngle, bool PinionRightHand,
    double? MeasuredDiameter = null, double? MeasurementTolerance = null,
    double? TargetDistance = null, double? TargetRatio = null,
    double? DistanceTolerance = null, double? RatioTolerance = null, GearInput? SingleGear = null,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)] double ProfileShift = 0,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)] double Backlash = 0);

internal static class WorkshopEngine
{
    internal const double MinimumModule = 0.000001;
    internal const double MaximumModule = 10000;
    internal const double MaximumPressureAngle = 45;
    internal const int MaximumGearTeeth = GearEngine.MaximumGearTeeth;
    internal const double MinimumArrangementAngle = 0.01;

    // Common preferred and secondary metric modules. Other modules can be planned manually.
    private static readonly double[] Modules =
    [
        0.1, 0.12, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7,
        0.75, 0.8, 0.9, 1, 1.125, 1.25, 1.375, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3, 3.5,
        4, 4.5, 5, 5.5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 25, 28, 32, 36, 40, 45, 50
    ];

    internal static double EstimateModule(int teeth, double outsideDiameter) => outsideDiameter / (teeth + 2.0);

    internal static IEnumerable<ModuleCandidate> Measure(int teeth, double outsideDiameter, double tolerance) =>
        Modules.Select(module => Measurement(module, teeth, outsideDiameter, tolerance))
        .OrderBy(candidate => Math.Abs(candidate.Error))
        .Take(8);

    internal static ModuleCandidate Measurement(double module, int teeth, double measured, double tolerance)
    {
        // Standard modules have at most three decimals. Preserve nonstandard imported
        // modules and finer measurements instead of rounding them to the integer grid.
        double milliModule = Math.Round(module * 1000);
        bool standardPrecision = milliModule / 1000 == module;
        double microns = milliModule * (teeth + 2);
        double diameter = standardPrecision ? microns / 1000 : module * (teeth + 2);
        double scaled = Math.Round(measured * 1e9);
        double error = standardPrecision && scaled / 1e9 == measured && microns <= 1e9
            ? (microns * 1e6 - scaled) / 1e9 : diameter - measured;
        return new(module, diameter, error, Math.Abs(error) <= tolerance);
    }

    internal static PairCandidate Geometry(WorkshopKind kind, double module, int teeth1, int teeth2,
        double angle, double targetDistance = 0, double targetRatio = 0, double distanceTolerance = 0,
        double ratioTolerance = 0)
    {
        // KHK Gear Technical Reference, ch. 4: reference cylinders and pitch cones.
        double radians = angle * Math.PI / 180;
        double d1, d2, distance, ratio;
        if (kind == WorkshopKind.ExternalSpur)
            (d1, d2, distance, ratio) = SpurPair.spurLayout(module, teeth1, teeth2);
        else
        {
            ratio = (double)teeth2 / teeth1;
            double transverseModule = kind == WorkshopKind.ParallelHelical ? module / Math.Cos(radians) : module;
            d1 = transverseModule * teeth1;
            d2 = transverseModule * teeth2;
            distance = kind == WorkshopKind.InternalSpur ? (d2 - d1) / 2 : (d1 + d2) / 2;
        }
        double? cone1 = null;
        double? cone2 = null;

        if (kind == WorkshopKind.StraightBevel)
        {
            double delta1 = Math.Atan2(Math.Sin(radians), ratio + Math.Cos(radians));
            double delta2 = radians - delta1;
            cone1 = delta1 * 180 / Math.PI;
            cone2 = delta2 * 180 / Math.PI;
            distance = d1 / (2 * Math.Sin(delta1));
        }

        double ratioError = ratio - targetRatio;
        double distanceError = distance - targetDistance;
        return new PairCandidate(teeth1, teeth2, ratio, distance, ratioError, distanceError, d1, d2,
            cone1, cone2, IsWithin(distanceError, distanceTolerance, targetDistance) &&
            IsWithin(ratioError, ratioTolerance, targetRatio));
    }

    internal static List<PairCandidate> Plan(WorkshopKind kind, double module, double angle,
        double distance, double ratio, double distanceTolerance, double ratioTolerance, int minTeeth, int maxTeeth,
        double pressureAngle = 20, double shift = 0, double backlash = 0)
    {
        if (minTeeth < 3 || maxTeeth > 300 || minTeeth > maxTeeth)
            throw new ArgumentOutOfRangeException(nameof(minTeeth), "Choose an ordered tooth range from 3 to 300.");
        if (!Positive(distance) || !Positive(ratio) || !Nonnegative(distanceTolerance) || !Nonnegative(ratioTolerance))
            throw new ArgumentException("Invalid planning targets or tolerances.");

        if (!double.IsFinite(pressureAngle) || pressureAngle is <= 0 or >= MaximumPressureAngle)
            throw new ArgumentOutOfRangeException(nameof(pressureAngle));

        // Check each distinct spur only once, before taking the top 30. An internal
        // ring has no external involute profile, but its pinion still needs one.
        bool spur = kind is WorkshopKind.ExternalSpur or WorkshopKind.InternalSpur;
        if (!SpurPair.validAdjustment(module, shift, backlash) ||
            (kind != WorkshopKind.ExternalSpur && (shift != 0 || backlash != 0)))
            throw new ArgumentException("Invalid profile adjustment.");
        Span<bool> eligible = stackalloc bool[maxTeeth + 1];
        Span<bool> wheels = stackalloc bool[maxTeeth + 1];
        if (spur)
            for (int z = minTeeth; z <= maxTeeth; z++)
            {
                eligible[z] = SpurPair.hasSpurProfile(module, z, pressureAngle, shift, backlash);
                wheels[z] = shift == 0 ? eligible[z] : SpurPair.hasSpurProfile(module, z, pressureAngle, -shift, backlash);
            }

        const int limit = 30;
        double distanceScale = distanceTolerance > 0 ? distanceTolerance : distance;
        double ratioScale = ratioTolerance > 0 ? ratioTolerance : ratio;
        // The worst retained pair stays at the head. The pinion breaks ties in enumeration order.
        var best = new PriorityQueue<PairCandidate, (bool, double, int, int)>(limit);
        for (int z1 = minTeeth; z1 <= maxTeeth; z1++)
        {
            if (spur && !eligible[z1]) continue;
            for (int z2 = minTeeth; z2 <= maxTeeth; z2++)
            {
                if (kind == WorkshopKind.ExternalSpur && !wheels[z2]) continue;
                if (kind == WorkshopKind.InternalSpur && z2 <= z1)
                    continue;

                var pair = Geometry(kind, module, z1, z2, angle, distance, ratio, distanceTolerance, ratioTolerance);
                double error = Math.Abs(pair.DistanceError) / distanceScale + Math.Abs(pair.RatioError) / ratioScale;
                var rank = (pair.WithinTolerance, -error, -(z1 + z2), -z1);
                if (best.Count < limit) best.Enqueue(pair, rank);
                else best.EnqueueDequeue(pair, rank);
            }
        }

        var ordered = new List<PairCandidate>(best.Count);
        while (best.TryDequeue(out var pair, out _)) ordered.Add(pair);
        ordered.Reverse();
        return ordered;
    }

    private static bool IsWithin(double error, double tolerance, double target) =>
        Math.Abs(error) <= tolerance + 4 * (Math.BitIncrement(Math.Abs(target)) - Math.Abs(target));

    // A job contains one named gear type. Flags-style comma lists change the
    // geometry silently when read by the default enum converter.
    private sealed class JobEnum<T> : JsonConverter<T> where T : struct, Enum
    {
        public override T Read(ref Utf8JsonReader reader, Type type, JsonSerializerOptions options)
        {
            if (reader.TokenType == JsonTokenType.String && reader.GetString() is string name &&
                Enum.TryParse<T>(name, true, out var value) &&
                string.Equals(Enum.GetName(value), name, StringComparison.OrdinalIgnoreCase))
                return value;
            throw new JsonException("Expected a single named gear type.");
        }

        public override void Write(Utf8JsonWriter writer, T value, JsonSerializerOptions options) =>
            writer.WriteStringValue(value.ToString());
    }

    private sealed class JobNumber : JsonConverter<double>
    {
        public override double Read(ref Utf8JsonReader reader, Type type, JsonSerializerOptions options)
        {
            double value = reader.GetDouble();
            if (!double.IsFinite(value)) throw new JsonException("Number out of range.");
            if (value == 0)
            {
                ReadOnlySpan<byte> token = reader.HasValueSequence ? reader.ValueSequence.ToArray() : reader.ValueSpan;
                int exponent = token.IndexOfAny((byte)'e', (byte)'E');
                if ((exponent < 0 ? token : token[..exponent]).ContainsAnyInRange((byte)'1', (byte)'9'))
                    throw new JsonException("Number underflows to zero.");
            }
            return value;
        }

        public override void Write(Utf8JsonWriter writer, double value, JsonSerializerOptions options) =>
            writer.WriteNumberValue(value);
    }

    private static readonly JsonSerializerOptions JobOptions = new()
    {
        WriteIndented = true,
        UnmappedMemberHandling = JsonUnmappedMemberHandling.Disallow,
        AllowDuplicateProperties = false,
        Converters = { new JobEnum<WorkshopKind>(), new JobEnum<GearType>(), new JobNumber() }
    };

    internal static WorkshopJob ReadJob(string file)
    {
        using var stream = File.OpenRead(file);
        return ReadJob(stream);
    }

    internal static WorkshopJob ReadJob(Stream stream)
    {
        if (stream.Length > 32 * 1024)
            throw new InvalidDataException("Workshop job is too large.");
        WorkshopJob? job = JsonSerializer.Deserialize<WorkshopJob>(stream, JobOptions);
        if (job is null || !IsValidJob(job))
            throw new InvalidDataException("Invalid or unsupported workshop job.");
        return job;
    }

    internal static void WriteJob(string file, WorkshopJob job)
    {
        if (!IsValidJob(job))
            throw new InvalidDataException("Invalid workshop job.");

        string temporary = Path.Combine(Path.GetDirectoryName(Path.GetFullPath(file))!, $".{Guid.NewGuid():N}.tmp");
        try
        {
            using (FileStream stream = new(temporary, FileMode.CreateNew, FileAccess.Write, FileShare.None))
            {
                JsonSerializer.Serialize(stream, job, JobOptions);
                stream.Flush(flushToDisk: true);
            }
            File.Move(temporary, file, overwrite: true);
        }
        finally
        {
            if (File.Exists(temporary))
                File.Delete(temporary);
        }
    }

    internal static bool IsValidJob(WorkshopJob job)
    {
        bool adjusted = job.ProfileShift != 0 || job.Backlash != 0;
        if (job.Version != (adjusted ? 2 : 1) ||
            (adjusted && (job.Kind != WorkshopKind.ExternalSpur || job.MeasuredDiameter.HasValue ||
                (job.SingleGear is null && !job.Teeth2.HasValue) ||
                !SpurPair.validAdjustment(job.Module, job.ProfileShift, job.Backlash))) ||
            !Enum.IsDefined(job.Kind) ||
            !double.IsFinite(job.Module) || job.Module is < MinimumModule or > MaximumModule ||
            job.Teeth1 is < 3 or > MaximumGearTeeth ||
            !double.IsFinite(job.PressureAngle) || job.PressureAngle is <= 0 or >= MaximumPressureAngle ||
            job.Teeth2 is < 3 or > MaximumGearTeeth ||
            (job.MeasuredDiameter is double diameter && (!Positive(diameter) || EstimateModule(job.Teeth1, diameter) == 0)) ||
            (job.MeasurementTolerance is double tolerance && !Nonnegative(tolerance)))
            return false;

        bool hasTarget = job.TargetDistance.HasValue || job.TargetRatio.HasValue ||
            job.DistanceTolerance.HasValue || job.RatioTolerance.HasValue;
        if (job.SingleGear is GearInput single)
        {
            if (job.Teeth2.HasValue || hasTarget || job.ArrangementAngle.HasValue ||
                job.MeasuredDiameter.HasValue || job.MeasurementTolerance.HasValue ||
                !Enum.IsDefined(single.Type) || JobKind(single.Type) != job.Kind ||
                single.Module != job.Module || single.Teeth != job.Teeth1 ||
                single.ProfileShift != job.ProfileShift || single.Backlash != job.Backlash ||
                single.PressureAngle != job.PressureAngle || job.PinionRightHand ||
                (single.Type is GearType.Spur or GearType.Bevel && single.HelixAngle != 0) ||
                (single.Type != GearType.Internal && single.PipeDiameter != 0) ||
                (single.Type == GearType.Internal && (single.Bore != 0 || single.KeywayWidth != 0 || single.KeywayDepth != 0)) ||
                (single.Type != GearType.Bevel && single.BevelPitchAngle != 45))
                return false;
            try
            {
                GearEngine.Calculate(single);
                return true;
            }
            catch (ArgumentException)
            {
                return false;
            }
        }

        if (hasTarget && (!job.Teeth2.HasValue ||
            job.TargetDistance is not double distance || !Positive(distance) ||
            job.TargetRatio is not double ratio || !Positive(ratio) ||
            job.DistanceTolerance is not double deltaDistance || !Nonnegative(deltaDistance) ||
            job.RatioTolerance is not double deltaRatio || !Nonnegative(deltaRatio)))
            return false;

        bool validShape = job.Kind switch
        {
            WorkshopKind.ExternalSpur => job.ArrangementAngle is null &&
                (job.MeasuredDiameter.HasValue == job.MeasurementTolerance.HasValue) &&
                (!job.Teeth2.HasValue || !job.MeasuredDiameter.HasValue),
            WorkshopKind.InternalSpur => job.Teeth2 > job.Teeth1 && job.ArrangementAngle is null && job.MeasuredDiameter is null && job.MeasurementTolerance is null,
            WorkshopKind.ParallelHelical => job.Teeth2.HasValue && job.ArrangementAngle is >= MinimumArrangementAngle and <= 60 && job.MeasuredDiameter is null && job.MeasurementTolerance is null,
            WorkshopKind.StraightBevel => job.Teeth2.HasValue && job.ArrangementAngle is >= MinimumArrangementAngle and <= 90 && job.MeasuredDiameter is null && job.MeasurementTolerance is null,
            _ => false
        };
        if (!validShape) return false;

        // Comparison builds both profiles. Reject an unusable job before replacing A or B.
        try
        {
            GearEngine.Calculate(GearForJob(job)!);
            if (job.Teeth2.HasValue) GearEngine.Calculate(GearForJob(job, second: true)!);
            return true;
        }
        catch (ArgumentException)
        {
            return false;
        }
    }

    internal static WorkshopJob FromSingleGear(GearInput gear) =>
        new(gear.ProfileShift == 0 && gear.Backlash == 0 ? 1 : 2, JobKind(gear.Type), gear.Module, gear.Teeth,
            null, gear.PressureAngle, null, false, SingleGear: gear, ProfileShift: gear.ProfileShift, Backlash: gear.Backlash);

    internal static GearInput? GearForJob(WorkshopJob job, bool second = false)
    {
        if (job.SingleGear is GearInput single)
            return second ? null : single;
        int? teeth = second ? job.Teeth2 : job.Teeth1;
        if (!teeth.HasValue)
            return null;

        double angle = job.ArrangementAngle ?? 0;
        var input = new GearInput(GearType.Spur, job.Module, teeth.Value, PressureAngle: job.PressureAngle,
            ProfileShift: second ? -job.ProfileShift : job.ProfileShift, Backlash: job.Backlash);
        switch (job.Kind)
        {
            case WorkshopKind.InternalSpur when second:
                return input with { Type = GearType.Internal };
            case WorkshopKind.ParallelHelical:
                double helix = job.PinionRightHand == second ? -angle : angle;
                return input with { Type = GearType.Helical, HelixAngle = helix };
            case WorkshopKind.StraightBevel when job.Teeth2 is int teeth2:
                PairCandidate pair = Geometry(job.Kind, job.Module, job.Teeth1, teeth2, angle);
                double? pitchAngle = second ? pair.ConeAngle2 : pair.ConeAngle1;
                return pitchAngle.HasValue ? input with { Type = GearType.Bevel, BevelPitchAngle = pitchAngle.Value } : null;
            default:
                return input;
        }
    }

    private static WorkshopKind JobKind(GearType type) => type switch
    {
        GearType.Spur => WorkshopKind.ExternalSpur,
        GearType.Internal => WorkshopKind.InternalSpur,
        GearType.Helical => WorkshopKind.ParallelHelical,
        GearType.Bevel => WorkshopKind.StraightBevel,
        _ => throw new ArgumentOutOfRangeException(nameof(type))
    };

    private static bool Positive(double value) => double.IsFinite(value) && value > 0 && value <= 1_000_000;
    private static bool Nonnegative(double value) => double.IsFinite(value) && value >= 0 && value <= 1_000_000;
}
