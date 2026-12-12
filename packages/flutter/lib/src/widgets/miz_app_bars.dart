import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';
import 'miz_feedback.dart';

/// Mizaniya Pay wordmark: a stacked-coin mark, "Mizaniya" in Primary 600 and "Pay" in Secondary.
/// Figma: Components › Logo. Drawn in code so it scales and needs no asset.
class MizLogo extends StatelessWidget {
  const MizLogo({super.key, this.height = 32, this.showText = true});
  final double height;
  final bool showText;

  @override
  Widget build(BuildContext context) {
    final mark = SizedBox(
      width: height,
      height: height,
      child: CustomPaint(painter: _CoinMarkPainter()),
    );
    if (!showText) return Semantics(label: 'Mizaniya Pay', child: mark);
    final base = context.miz.text.md;
    return Semantics(
      label: 'Mizaniya Pay',
      excludeSemantics: true,
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          mark,
          SizedBox(width: height * 0.12),
          Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Mizaniya',
                style: base.copyWith(fontSize: height * 0.5, height: 1, fontWeight: FontWeight.w700, color: MizColors.primary600),
              ),
              Text(
                'Pay',
                style: base.copyWith(fontSize: height * 0.4, height: 1, fontWeight: FontWeight.w500, color: MizColors.secondary600),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _CoinMarkPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width, h = size.height;
    void coin(double dy, Color face, Color edge) {
      final r = Rect.fromCenter(center: Offset(w / 2, h * dy), width: w * 0.92, height: h * 0.34);
      canvas.drawOval(r.shift(Offset(0, h * 0.07)), Paint()..color = edge);
      canvas.drawOval(r, Paint()..color = face);
    }

    coin(0.66, MizColors.primary600, MizColors.primary800);
    coin(0.48, MizColors.secondary500, MizColors.secondary600);
    coin(0.3, MizColors.primary500, MizColors.primary700);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

/// Bell button with an unread dot (Figma: Components › notification bell off/on).
/// The bell shakes once whenever [count] goes up.
class MizNotificationBell extends StatelessWidget {
  const MizNotificationBell({super.key, this.count = 0, this.onPressed});
  final int count;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    final motion = MizMotion.of(context);
    return IconButton(
      tooltip: count > 0 ? 'Notifications, $count unread' : 'Notifications',
      onPressed: onPressed,
      icon: Stack(
        clipBehavior: Clip.none,
        children: [
          MizAnimatedIcon(icon: Iconsax.notification_copy, trigger: count, animation: MizIconAnimation.shake, color: MizColors.gray900),
          PositionedDirectional(
            top: 0,
            end: 1,
            child: AnimatedScale(
              scale: count > 0 ? 1 : 0,
              duration: motion.base,
              curve: motion.pop,
              child: Container(
                width: 8,
                height: 8,
                decoration: BoxDecoration(
                  color: MizColors.error500,
                  shape: BoxShape.circle,
                  border: Border.all(color: MizColors.white, width: 1.5),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

/// Main-tab header: logo on the start side, notification bell on the end side
/// (Home, Activity, Marketplace in the Figma).
class MizBrandAppBar extends StatelessWidget implements PreferredSizeWidget {
  const MizBrandAppBar({super.key, this.notificationCount = 0, this.onNotifications, this.actions = const [], this.backgroundColor});
  final int notificationCount;
  final VoidCallback? onNotifications;
  final List<Widget> actions;
  final Color? backgroundColor;

  @override
  Size get preferredSize => const Size.fromHeight(64);

  @override
  Widget build(BuildContext context) {
    return AppBar(
      toolbarHeight: 64,
      automaticallyImplyLeading: false,
      backgroundColor: backgroundColor ?? MizColors.white,
      surfaceTintColor: Colors.transparent,
      titleSpacing: MizSpacing.s4,
      title: const MizLogo(),
      actions: [
        ...actions,
        MizNotificationBell(count: notificationCount, onPressed: onNotifications),
        const SizedBox(width: MizSpacing.s2),
      ],
    );
  }
}

/// Inner-page header: back arrow + title (Figma "Back Icon" + title, e.g. "Send Money", "Cards").
/// The arrow flips in RTL.
class MizAppBar extends StatelessWidget implements PreferredSizeWidget {
  const MizAppBar({super.key, required this.title, this.onBack, this.actions = const [], this.backgroundColor, this.bottom});
  final String title;

  /// Defaults to `Navigator.maybePop`.
  final VoidCallback? onBack;
  final List<Widget> actions;
  final Color? backgroundColor;
  final PreferredSizeWidget? bottom;

  @override
  Size get preferredSize => Size.fromHeight(56 + (bottom?.preferredSize.height ?? 0));

  @override
  Widget build(BuildContext context) {
    return AppBar(
      automaticallyImplyLeading: false,
      backgroundColor: backgroundColor ?? MizColors.white,
      surfaceTintColor: Colors.transparent,
      centerTitle: false,
      titleSpacing: 0,
      leading: MizBackButton(onPressed: onBack),
      title: Text(
        title,
        style: context.miz.text.lg.copyWith(fontWeight: FontWeight.w500, color: MizColors.gray900),
      ),
      actions: actions,
      bottom: bottom,
    );
  }
}

/// Back arrow that mirrors in RTL.
class MizBackButton extends StatelessWidget {
  const MizBackButton({super.key, this.onPressed});
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    return IconButton(
      tooltip: 'Back',
      onPressed: onPressed ?? () => Navigator.maybePop(context),
      icon: Transform.flip(
        flipX: Directionality.of(context) == TextDirection.rtl,
        child: const Icon(Iconsax.arrow_left_copy, color: MizColors.gray900),
      ),
    );
  }
}

/// Sign-up / KYC header: back arrow, "Step 2/3" and a progress ring that fills as steps advance.
/// Figma: Components › steppers (sign up, KYC).
class MizStepAppBar extends StatelessWidget implements PreferredSizeWidget {
  const MizStepAppBar({super.key, required this.step, required this.total, this.onBack, this.label = 'Step'});
  final int step;
  final int total;
  final VoidCallback? onBack;
  final String label;

  @override
  Size get preferredSize => const Size.fromHeight(56);

  @override
  Widget build(BuildContext context) {
    return AppBar(
      automaticallyImplyLeading: false,
      backgroundColor: MizColors.white,
      surfaceTintColor: Colors.transparent,
      leading: MizBackButton(onPressed: onBack),
      actions: [
        Semantics(
          label: '$label $step of $total',
          excludeSemantics: true,
          child: Row(
            children: [
              Text('$label $step/$total', style: context.miz.text.md.copyWith(color: MizSemanticColors.textMuted)),
              const SizedBox(width: MizSpacing.s2),
              MizStepRing(value: step / total),
            ],
          ),
        ),
        const SizedBox(width: MizSpacing.s4),
      ],
    );
  }
}

/// Circular progress for steppers; animates between values.
class MizStepRing extends StatelessWidget {
  const MizStepRing({super.key, required this.value, this.size = 28, this.stroke = 3.5});
  final double value;
  final double size;
  final double stroke;

  @override
  Widget build(BuildContext context) {
    final motion = MizMotion.of(context);
    return TweenAnimationBuilder<double>(
      tween: Tween(end: value.clamp(0, 1)),
      duration: motion.slow,
      curve: motion.standard,
      builder: (_, v, _) => SizedBox(
        width: size,
        height: size,
        child: CustomPaint(painter: _RingPainter(v, stroke)),
      ),
    );
  }
}

class _RingPainter extends CustomPainter {
  _RingPainter(this.value, this.stroke);
  final double value;
  final double stroke;

  @override
  void paint(Canvas canvas, Size size) {
    final rect = Offset.zero & size;
    final r = rect.deflate(stroke / 2);
    final track = Paint()
      ..color = MizColors.gray100
      ..style = PaintingStyle.stroke
      ..strokeWidth = stroke;
    final arc = Paint()
      ..color = MizColors.primary600
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeWidth = stroke;
    canvas.drawOval(r, track);
    canvas.drawArc(r, -math.pi / 2, 2 * math.pi * value, false, arc);
  }

  @override
  bool shouldRepaint(covariant _RingPainter old) => old.value != value;
}

/// Auth page intro: small illustration icon, big title, muted description
/// (Figma: "Phone Number", "Verify the email!", "Create password").
class MizAuthHeader extends StatelessWidget {
  const MizAuthHeader({super.key, required this.title, this.description, this.icon, this.trailing});
  final String title;
  final String? description;
  final IconData? icon;

  /// e.g. an editable email line under the description.
  final Widget? trailing;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (icon != null) ...[
          Container(
            width: 56,
            height: 56,
            decoration: BoxDecoration(color: MizColors.primary50, borderRadius: BorderRadius.circular(MizRadius.xl)),
            child: Icon(icon, color: MizColors.primary600, size: 28),
          ),
          const SizedBox(height: MizSpacing.s4),
        ],
        Text(title, style: miz.text.h4.copyWith(color: MizColors.gray900)),
        if (description != null) ...[
          const SizedBox(height: MizSpacing.s2),
          Text(description!, style: miz.text.md.copyWith(color: MizSemanticColors.textMuted)),
        ],
        if (trailing != null) ...[const SizedBox(height: MizSpacing.s1), trailing!],
      ],
    );
  }
}
