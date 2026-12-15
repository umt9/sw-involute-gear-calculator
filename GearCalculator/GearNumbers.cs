using System.Globalization;

namespace GearCalculator;

// Both WPF screens use the same text rules. The geometry engine receives numbers only.
internal static class GearNumbers
{
    internal static bool TryReadTeeth(string text, int maximum, out int teeth) =>
        int.TryParse(text.Trim(), NumberStyles.None, CultureInfo.InvariantCulture, out teeth)
        && teeth >= 3 && teeth <= maximum;

    internal static bool TryRead(string text, out double value)
    {
        var normalized = text.Trim().Replace(',', '.').Replace('−', '-');
        if (!double.TryParse(normalized, NumberStyles.AllowLeadingSign | NumberStyles.AllowDecimalPoint |
                NumberStyles.AllowExponent, CultureInfo.InvariantCulture, out value) || !double.IsFinite(value))
            return false;
        // A truncated decimal or a nonzero value that underflows must not become a valid zero.
        int exponent = normalized.AsSpan().IndexOfAny('e', 'E');
        var digits = normalized.AsSpan(0, exponent < 0 ? normalized.Length : exponent);
        return digits[^1] != '.' && (value != 0 || !digits.ContainsAnyInRange('1', '9'));
    }

    internal static string Display(double value, CultureInfo culture) =>
        value.ToString(value != 0 && Math.Abs(value) < 0.0001 ? "G5" : "0.######", culture);
}
