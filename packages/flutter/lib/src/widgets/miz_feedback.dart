import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';
import 'package:lottie/lottie.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';

/// Three bouncing dots (Figma "Three-Dots" / "Spinner-Dots").
class MizDotsSpinner extends StatelessWidget {
  const MizDotsSpinner({super.key, this.color = MizColors.primary600, this.dotSize = 6});
  final Color color;
  final double dotSize;

  @override
  Widget build(BuildContext context) {
    final reduced = MizMotion.of(context).reduced;
    return Semantics(
      label: 'Loading',
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: List.generate(3, (i) {
          final dot = Container(
            width: dotSize,
            height: dotSize,
            margin: EdgeInsets.symmetric(horizontal: dotSize * 0.3),
            decoration: BoxDecoration(color: color, shape: BoxShape.circle),
          );
          if (reduced) return dot;
          return dot
              .animate(onPlay: (c) => c.repeat(reverse: true), delay: (i * 150).ms)
              .moveY(begin: 0, end: -dotSize * 0.5, duration: 450.ms, curve: Curves.easeInOut)
              .fade(begin: 0.4, end: 1, duration: 450.ms);
        }),
      ),
    );
  }
}

/// A check mark that draws itself.
class MizDrawnCheck extends StatelessWidget {
  const MizDrawnCheck({super.key, this.color = MizColors.white, this.size = 20, this.strokeWidth = 2.2});
  final Color color;
  final double size;
  final double strokeWidth;

  @override
  Widget build(BuildContext context) {
    final m = MizMotion.of(context);
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: m.reduced ? 1 : 0, end: 1),
      duration: const Duration(milliseconds: 280),
      curve: m.standard,
      builder: (_, t, _) => CustomPaint(size: Size.square(size), painter: _CheckPainter(t, color, strokeWidth)),
    );
  }
}

class _CheckPainter extends CustomPainter {
  _CheckPainter(this.t, this.color, this.stroke, {this.cross = false});
  final double t;
  final Color color;
  final double stroke;
  final bool cross;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 24;
    final paint = Paint()
      ..color = color
      ..strokeWidth = stroke
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    final path = Path();
    if (cross) {
      path
        ..moveTo(8 * s, 8 * s)
        ..lineTo(16 * s, 16 * s)
        ..moveTo(16 * s, 8 * s)
        ..lineTo(8 * s, 16 * s);
    } else {
      path
        ..moveTo(5 * s, 12.5 * s)
        ..lineTo(9.5 * s, 17 * s)
        ..lineTo(19 * s, 7.5 * s);
    }
    for (final metric in path.computeMetrics()) {
      canvas.drawPath(metric.extractPath(0, metric.length * t), paint);
    }
  }

  @override
  bool shouldRepaint(_CheckPainter old) => old.t != t || old.color != color;
}

/// Payment success / failure mark: circle springs in, then the check (or cross) draws.
/// Plays a success or error haptic. Swap for [MizLottie] when design provides a file.
class MizResultMark extends StatefulWidget {
  const MizResultMark({super.key, this.success = true, this.size = 96, this.haptics = true});
  final bool success;
  final double size;
  final bool haptics;

  @override
  State<MizResultMark> createState() => _MizResultMarkState();
}

class _MizResultMarkState extends State<MizResultMark> {
  @override
  void initState() {
    super.initState();
    if (widget.haptics) {
      widget.success ? HapticFeedback.mediumImpact() : HapticFeedback.heavyImpact();
    }
  }

  @override
  Widget build(BuildContext context) {
    final m = MizMotion.of(context);
    final fg = widget.success ? MizColors.success500 : MizColors.error500;
    final bg = widget.success ? MizColors.success50 : MizColors.error50;
    return Semantics(
      label: widget.success ? 'Success' : 'Failed',
      child:
          Container(
                width: widget.size,
                height: widget.size,
                decoration: BoxDecoration(color: bg, shape: BoxShape.circle),
                alignment: Alignment.center,
                child: TweenAnimationBuilder<double>(
                  tween: Tween(begin: m.reduced ? 1 : 0, end: 1),
                  duration: const Duration(milliseconds: 350),
                  curve: m.standard,
                  builder: (_, t, _) => CustomPaint(
                    size: Size.square(widget.size * 0.55),
                    painter: _CheckPainter(t, fg, 3, cross: !widget.success),
                  ),
                ).animate(delay: m.reduced ? Duration.zero : 150.ms),
              )
              .animate()
              .scale(begin: const Offset(0.4, 0.4), end: const Offset(1, 1), duration: m.reduced ? Duration.zero : m.slow, curve: m.pop)
              .fadeIn(duration: m.fast),
    );
  }
}

/// Lottie animation that stays on its first frame when reduced motion is on.
class MizLottie extends StatelessWidget {
  const MizLottie.asset(this.source, {super.key, this.size = 120, this.repeat = false}) : network = false;
  const MizLottie.network(this.source, {super.key, this.size = 120, this.repeat = false}) : network = true;
  final String source;
  final bool network;
  final double size;
  final bool repeat;

  @override
  Widget build(BuildContext context) {
    final reduced = MizMotion.of(context).reduced;
    return network
        ? Lottie.network(source, width: size, height: size, repeat: repeat && !reduced, animate: !reduced)
        : Lottie.asset(source, width: size, height: size, repeat: repeat && !reduced, animate: !reduced);
  }
}

/// Shimmering placeholder (use instead of spinners for content).
class MizSkeleton extends StatelessWidget {
  const MizSkeleton({super.key, this.width, this.height = 16, this.radius = MizRadius.md, this.circle = false});
  final double? width;
  final double height;
  final double radius;
  final bool circle;

  @override
  Widget build(BuildContext context) {
    final box = Container(
      width: circle ? height : width,
      height: height,
      decoration: BoxDecoration(
        color: MizColors.gray100,
        borderRadius: circle ? null : BorderRadius.circular(radius),
        shape: circle ? BoxShape.circle : BoxShape.rectangle,
      ),
    );
    if (MizMotion.of(context).reduced) return box;
    return box.animate(onPlay: (c) => c.repeat()).shimmer(duration: 1400.ms, color: MizColors.gray50);
  }
}

enum MizIconAnimation { spin, shake, pop, bounce }

/// Replays an animation on [icon] whenever [trigger] changes (e.g. new notification count).
class MizAnimatedIcon extends StatelessWidget {
  const MizAnimatedIcon({super.key, required this.icon, required this.trigger, this.animation = MizIconAnimation.pop, this.size = 24, this.color});
  final IconData icon;
  final Object? trigger;
  final MizIconAnimation animation;
  final double size;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final child = Icon(icon, size: size, color: color);
    if (MizMotion.of(context).reduced) return child;
    final a = child.animate(key: ValueKey(trigger));
    return switch (animation) {
      MizIconAnimation.spin => a.rotate(begin: 0, end: 1, duration: 600.ms, curve: Curves.easeInOut),
      MizIconAnimation.shake => a.shake(hz: 5, rotation: math.pi / 14, duration: 600.ms),
      MizIconAnimation.pop => a.scaleXY(begin: 1, end: 1.25, duration: 160.ms).then().scaleXY(begin: 1.25, end: 1, duration: 160.ms),
      MizIconAnimation.bounce => a.moveY(begin: 0, end: -4, duration: 200.ms).then().moveY(begin: -4, end: 0, duration: 200.ms),
    };
  }
}

enum MizToastTone { success, error, warning, info }

/// Floating toast with icon, slide-in and countdown bar.
abstract final class MizToast {
  static void show(
    BuildContext context, {
    required String title,
    String? description,
    MizToastTone tone = MizToastTone.info,
    Duration duration = const Duration(seconds: 4),
    String? actionLabel,
    VoidCallback? onAction,
  }) {
    final (icon, color) = switch (tone) {
      MizToastTone.success => (Iconsax.tick_circle, MizColors.success500),
      MizToastTone.error => (Iconsax.danger, MizColors.error500),
      MizToastTone.warning => (Iconsax.warning_2, MizColors.warning500),
      MizToastTone.info => (Iconsax.info_circle, MizColors.primary500),
    };
    final miz = context.miz;
    final messenger = ScaffoldMessenger.of(context);
    messenger.hideCurrentSnackBar();
    messenger.showSnackBar(
      SnackBar(
        duration: duration,
        padding: EdgeInsets.zero,
        backgroundColor: MizColors.white,
        elevation: 6,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(MizRadius.lg),
          side: const BorderSide(color: MizColors.gray200),
        ),
        action: actionLabel != null ? SnackBarAction(label: actionLabel, textColor: MizColors.primary600, onPressed: onAction ?? () {}) : null,
        content: ClipRRect(
          borderRadius: BorderRadius.circular(MizRadius.lg),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Padding(
                padding: const EdgeInsets.all(MizSpacing.s4),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Icon(icon, color: color, size: 20),
                    const SizedBox(width: MizSpacing.s3),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            title,
                            style: miz.text.md.copyWith(fontWeight: FontWeight.w500, color: MizColors.gray900),
                          ),
                          if (description != null) Text(description, style: miz.text.sm.copyWith(color: MizSemanticColors.textMuted)),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              TweenAnimationBuilder<double>(
                tween: Tween(begin: 1, end: 0),
                duration: duration,
                builder: (_, v, _) => Align(
                  alignment: AlignmentDirectional.centerStart,
                  child: FractionallySizedBox(
                    widthFactor: v,
                    child: Container(height: 2, color: color),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// Bottom sheet with the brand shape, drag handle and spring-in.
Future<T?> showMizBottomSheet<T>(
  BuildContext context, {
  required WidgetBuilder builder,
  bool isScrollControlled = true,
  bool isDismissible = true,
  bool enableDrag = true,
}) {
  return showModalBottomSheet<T>(
    context: context,
    isScrollControlled: isScrollControlled,
    isDismissible: isDismissible,
    enableDrag: enableDrag,
    useSafeArea: true,
    sheetAnimationStyle: AnimationStyle(duration: MizMotion.of(context).slow, curve: MizEasing.decelerate, reverseDuration: MizMotion.of(context).base),
    builder: (ctx) => Padding(
      padding: EdgeInsets.only(left: MizSpacing.s4, right: MizSpacing.s4, bottom: MediaQuery.viewInsetsOf(ctx).bottom + MizSpacing.s6),
      child: builder(ctx),
    ),
  );
}
