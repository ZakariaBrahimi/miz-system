import 'package:flutter/material.dart';

import '../tokens/miz_tokens.g.dart';

/// Which product theme to build.
enum MizProduct { app, partner }

/// Brand values that Material's [ThemeData] has no slot for.
/// Read them with `context.miz` (see [MizContext]).
@immutable
class MizThemeData extends ThemeExtension<MizThemeData> {
  const MizThemeData({
    required this.product,
    required this.controlHeightSm,
    required this.controlHeightMd,
    required this.controlHeightLg,
    required this.inputHeight,
    required this.strongWeight,
    required this.text,
  });

  final MizProduct product;
  final double controlHeightSm;
  final double controlHeightMd;
  final double controlHeightLg;
  final double inputHeight;
  final FontWeight strongWeight;
  final MizTextStyles text;

  static MizThemeData forProduct(MizProduct product) => switch (product) {
    MizProduct.app => MizThemeData(
      product: product,
      controlHeightSm: MizAppTheme.heightSm,
      controlHeightMd: MizAppTheme.heightMd,
      controlHeightLg: MizAppTheme.heightLg,
      inputHeight: MizAppTheme.inputHeight,
      strongWeight: MizAppTheme.strongWeight,
      text: const MizTextStyles(
        h1: MizAppTheme.h1,
        h2: MizAppTheme.h2,
        h3: MizAppTheme.h3,
        h4: MizAppTheme.h4,
        h5: MizAppTheme.h5,
        xl: MizAppTheme.textXl,
        lg: MizAppTheme.textLg,
        md: MizAppTheme.textMd,
        sm: MizAppTheme.textSm,
        xs: MizAppTheme.textXs,
      ),
    ),
    MizProduct.partner => MizThemeData(
      product: product,
      controlHeightSm: MizPartnerTheme.heightSm,
      controlHeightMd: MizPartnerTheme.heightMd,
      controlHeightLg: MizPartnerTheme.heightLg,
      inputHeight: MizPartnerTheme.inputHeight,
      strongWeight: MizPartnerTheme.strongWeight,
      text: const MizTextStyles(
        h1: MizPartnerTheme.h1,
        h2: MizPartnerTheme.h2,
        h3: MizPartnerTheme.h3,
        h4: MizPartnerTheme.h4,
        h5: MizPartnerTheme.h5,
        xl: MizPartnerTheme.textXl,
        lg: MizPartnerTheme.textLg,
        md: MizPartnerTheme.textMd,
        sm: MizPartnerTheme.textSm,
        xs: MizPartnerTheme.textXs,
      ),
    ),
  };

  @override
  MizThemeData copyWith({double? inputHeight}) => MizThemeData(
    product: product,
    controlHeightSm: controlHeightSm,
    controlHeightMd: controlHeightMd,
    controlHeightLg: controlHeightLg,
    inputHeight: inputHeight ?? this.inputHeight,
    strongWeight: strongWeight,
    text: text,
  );

  @override
  MizThemeData lerp(ThemeExtension<MizThemeData>? other, double t) => t < 0.5 ? this : (other as MizThemeData? ?? this);
}

/// The type scale for one product (Figma "Typography" frame).
@immutable
class MizTextStyles {
  const MizTextStyles({
    required this.h1,
    required this.h2,
    required this.h3,
    required this.h4,
    required this.h5,
    required this.xl,
    required this.lg,
    required this.md,
    required this.sm,
    required this.xs,
  });
  final TextStyle h1, h2, h3, h4, h5, xl, lg, md, sm, xs;
}

extension MizContext on BuildContext {
  /// Brand theme values: `context.miz.text.md`, `context.miz.inputHeight`…
  MizThemeData get miz => Theme.of(this).extension<MizThemeData>() ?? MizThemeData.forProduct(MizProduct.app);
}

/// Builds Material 3 [ThemeData] from the Mizaniya tokens.
abstract final class MizTheme {
  /// Consumer app theme (Satoshi; declare the Satoshi font in your app's pubspec).
  static ThemeData app() => _build(MizProduct.app);

  /// Partner theme (Poppins, bundled).
  static ThemeData partner() => _build(MizProduct.partner);

  static ThemeData _build(MizProduct product) {
    final ext = MizThemeData.forProduct(product);
    final t = ext.text;
    final family = product == MizProduct.app ? MizAppTheme.fontFamily : MizPartnerTheme.fontFamily;
    final fallback = product == MizProduct.app ? MizAppTheme.fontFamilyFallback : MizPartnerTheme.fontFamilyFallback;

    const scheme = ColorScheme(
      brightness: Brightness.light,
      primary: MizColors.primary600,
      onPrimary: MizColors.white,
      primaryContainer: MizColors.primary50,
      onPrimaryContainer: MizColors.primary800,
      secondary: MizColors.secondary500,
      onSecondary: MizColors.primary800,
      secondaryContainer: MizColors.secondary50,
      onSecondaryContainer: MizColors.secondary800,
      tertiary: MizColors.success500,
      onTertiary: MizColors.white,
      error: MizColors.error500,
      onError: MizColors.white,
      errorContainer: MizColors.error50,
      onErrorContainer: MizColors.error700,
      surface: MizColors.surfaceCanvas,
      onSurface: MizColors.black,
      onSurfaceVariant: MizColors.gray500,
      surfaceContainerLowest: MizColors.white,
      surfaceContainerLow: MizColors.surfaceSubtle,
      surfaceContainer: MizColors.gray50,
      surfaceContainerHigh: MizColors.gray100,
      surfaceContainerHighest: MizColors.gray200,
      outline: MizColors.gray200,
      outlineVariant: MizColors.gray100,
      shadow: Color(0x1F121217),
      scrim: Color(0x660F172A),
      inverseSurface: MizColors.gray900,
      onInverseSurface: MizColors.white,
      inversePrimary: MizColors.primary300,
    );

    final radius = BorderRadius.circular(MizRadius.md);
    OutlineInputBorder border(Color c, [double w = 1]) => OutlineInputBorder(
      borderRadius: radius,
      borderSide: BorderSide(color: c, width: w),
    );

    final textTheme = TextTheme(
      displayLarge: t.h1,
      displayMedium: t.h2,
      displaySmall: t.h3,
      headlineMedium: t.h4,
      headlineSmall: t.h5,
      titleLarge: t.xl.copyWith(fontWeight: ext.strongWeight),
      titleMedium: t.lg.copyWith(fontWeight: FontWeight.w500),
      titleSmall: t.md.copyWith(fontWeight: FontWeight.w500),
      bodyLarge: t.lg,
      bodyMedium: t.md,
      bodySmall: t.sm,
      labelLarge: t.md.copyWith(fontWeight: FontWeight.w500),
      labelMedium: t.sm.copyWith(fontWeight: FontWeight.w500),
      labelSmall: t.xs.copyWith(fontWeight: FontWeight.w500),
    ).apply(bodyColor: MizColors.black, displayColor: MizColors.gray900);

    final buttonShape = WidgetStatePropertyAll(RoundedRectangleBorder(borderRadius: radius));
    final buttonSize = WidgetStatePropertyAll(Size(64, ext.controlHeightMd));

    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      fontFamily: family,
      fontFamilyFallback: fallback,
      textTheme: textTheme,
      scaffoldBackgroundColor: MizColors.surfaceCanvas,
      extensions: [ext],
      splashFactory: InkSparkle.splashFactory,
      // Improvement: input bg #FBFBFB + Gray 500 hint (AA), 48px app inputs, visible focus border.
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: MizColors.surfaceSubtle,
        isDense: true,
        constraints: BoxConstraints(minHeight: ext.inputHeight),
        contentPadding: const EdgeInsets.symmetric(horizontal: MizSpacing.s3, vertical: MizSpacing.s3),
        hintStyle: t.md.copyWith(color: MizSemanticColors.textPlaceholder),
        labelStyle: t.md.copyWith(fontWeight: FontWeight.w500, color: MizColors.black),
        helperStyle: t.sm.copyWith(color: MizSemanticColors.textMuted),
        errorStyle: t.sm.copyWith(color: MizColors.error500),
        prefixIconColor: MizColors.gray500,
        suffixIconColor: MizColors.gray500,
        border: border(MizColors.gray200),
        enabledBorder: border(MizColors.gray200),
        focusedBorder: border(MizColors.primary600, 1.5),
        errorBorder: border(MizColors.error500),
        focusedErrorBorder: border(MizColors.error500, 1.5),
        disabledBorder: border(Colors.transparent),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: ButtonStyle(
          shape: buttonShape,
          minimumSize: buttonSize,
          textStyle: WidgetStatePropertyAll(t.md.copyWith(fontWeight: FontWeight.w500)),
          backgroundColor: WidgetStateProperty.resolveWith(
            (s) => s.contains(WidgetState.disabled)
                ? MizSemanticColors.actionDisabledBg
                : s.contains(WidgetState.pressed)
                ? MizSemanticColors.actionPrimaryPressed
                : s.contains(WidgetState.hovered)
                ? MizSemanticColors.actionPrimaryHover
                : MizSemanticColors.actionPrimary,
          ),
          foregroundColor: WidgetStateProperty.resolveWith((s) => s.contains(WidgetState.disabled) ? MizSemanticColors.actionDisabledText : MizColors.white),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: ButtonStyle(
          shape: buttonShape,
          minimumSize: buttonSize,
          side: const WidgetStatePropertyAll(BorderSide(color: MizColors.gray200)),
          foregroundColor: const WidgetStatePropertyAll(MizColors.black),
          textStyle: WidgetStatePropertyAll(t.md.copyWith(fontWeight: FontWeight.w500)),
        ),
      ),
      textButtonTheme: TextButtonThemeData(
        style: ButtonStyle(
          foregroundColor: const WidgetStatePropertyAll(MizColors.primary600),
          textStyle: WidgetStatePropertyAll(t.md.copyWith(fontWeight: FontWeight.w500)),
        ),
      ),
      checkboxTheme: CheckboxThemeData(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(MizRadius.sm)),
        side: const BorderSide(color: MizColors.gray200, width: 1.5),
        fillColor: WidgetStateProperty.resolveWith((s) => s.contains(WidgetState.selected) ? MizColors.primary600 : MizColors.white),
      ),
      switchTheme: SwitchThemeData(
        trackColor: WidgetStateProperty.resolveWith((s) => s.contains(WidgetState.selected) ? MizColors.primary600 : MizColors.gray200),
        thumbColor: const WidgetStatePropertyAll(MizColors.white),
        trackOutlineColor: const WidgetStatePropertyAll(Colors.transparent),
      ),
      dividerTheme: const DividerThemeData(color: MizColors.gray100, thickness: 1, space: 1),
      bottomSheetTheme: const BottomSheetThemeData(
        backgroundColor: MizColors.white,
        showDragHandle: true,
        dragHandleColor: MizColors.gray300,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(MizRadius.xl))),
      ),
      snackBarTheme: SnackBarThemeData(
        behavior: SnackBarBehavior.floating,
        backgroundColor: MizColors.gray900,
        contentTextStyle: t.md.copyWith(color: MizColors.white),
        shape: RoundedRectangleBorder(borderRadius: radius),
      ),
    );
  }
}
