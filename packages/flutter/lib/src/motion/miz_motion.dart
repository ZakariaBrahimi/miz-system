import 'package:flutter/widgets.dart';

import '../tokens/miz_tokens.g.dart';

/// Motion tokens that respect the OS "reduce motion" / "remove animations" setting.
///
/// ```dart
/// final m = MizMotion.of(context);
/// AnimatedContainer(duration: m.base, curve: m.standard, …);
/// ```
@immutable
class MizMotion {
  const MizMotion._(this.reduced);

  /// True when the platform asked for reduced motion; every duration is then zero.
  final bool reduced;

  static MizMotion of(BuildContext context) => MizMotion._(MediaQuery.maybeDisableAnimationsOf(context) ?? false);

  Duration _d(Duration d) => reduced ? Duration.zero : d;

  Duration get fast => _d(MizDurations.fast);
  Duration get base => _d(MizDurations.base);
  Duration get slow => _d(MizDurations.slow);
  Duration get emphasis => _d(MizDurations.emphasis);

  Curve get standard => MizEasing.standard;
  Curve get decelerate => MizEasing.decelerate;
  Curve get accelerate => MizEasing.accelerate;

  /// Spring-like overshoot used for pops (badges, counters, PIN dots).
  Curve get pop => reduced ? Curves.linear : Curves.easeOutBack;
}

/// [AnimatedSize] that switches off when motion is reduced. (An AnimatedSize with a zero duration
/// re-lays itself out during layout and trips a Flutter assertion.)
class MizAnimatedSize extends StatelessWidget {
  const MizAnimatedSize({super.key, required this.child, this.alignment = Alignment.center});
  final Widget child;
  final AlignmentGeometry alignment;

  @override
  Widget build(BuildContext context) {
    final m = MizMotion.of(context);
    if (m.reduced) return child;
    return AnimatedSize(duration: m.base, curve: m.standard, alignment: alignment, child: child);
  }
}
