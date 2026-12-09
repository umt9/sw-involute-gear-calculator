using GearCalculator;

foreach (string invalid in new[] { "20,5", "20.5", "20.000000000000000000000000000000001", "NaN", "2e1", "2147483648" })
    Require(!GearInputText.TryReadToothCount(invalid, out _), $"Accepted invalid teeth count {invalid}.");

foreach (string whole in new[] { "20", "20,0", "20.00" })
    Require(GearInputText.TryReadToothCount(whole, out int count) && count == 20, $"Rejected whole teeth count {whole}.");

foreach (string decimalModule in new[] { "2,5", "2.5" })
{
    Require(GearInputText.TryReadNumber(decimalModule, out double module), $"Rejected module {decimalModule}.");
    Require(Math.Abs(module - 2.5) < 1e-10, $"Read an incorrect value for module {decimalModule}.");
    Require(Math.Abs(Calculate(module, 20).PitchDiameter - 50) < 1e-10, $"Calculated the wrong diameter for {decimalModule}.");
}

foreach (var row in new[] { ("20", 40.0, 37.58770483143634), ("40", 80.0, 75.17540966287268) })
{
    Require(GearInputText.TryReadToothCount(row.Item1, out int teeth), $"Rejected whole teeth count {row.Item1}.");
    var gear = Calculate(2, teeth);
    Require(Math.Abs(gear.PitchDiameter - row.Item2) < 1e-8, $"Wrong pitch diameter for {teeth} teeth.");
    Require(Math.Abs(gear.BaseDiameter - row.Item3) < 1e-8, $"Wrong base diameter for {teeth} teeth.");
    Require(gear.SwEquationX.StartsWith("X(t) = ", StringComparison.Ordinal), "Missing SOLIDWORKS X equation.");
    Require(gear.SwEquationY.StartsWith("Y(t) = ", StringComparison.Ordinal), "Missing SOLIDWORKS Y equation.");
}

try
{
    Calculate(2, 20.5);
    throw new InvalidOperationException("The engine accepted a fractional teeth count.");
}
catch (ArgumentOutOfRangeException e) when (e.ParamName == "z")
{
}

Console.WriteLine("Desktop inputs, reference gear diameters and SOLIDWORKS equations verified.");

static GearData Calculate(double module, double teeth) => GearEngine.Calculate(module, teeth, 0, 0, 0, 0, 0, 0, "Spur gear");

static void Require(bool condition, string message)
{
    if (!condition) throw new InvalidOperationException(message);
}
