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
