import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';

/// Figma: home quick action tile ("Component 196", 108×74, Gray 50, radius 12) with optional
/// "KYC Required" badge.
///
/// Improvements: press scale + haptic; locked tiles show a lock and stay tappable so
/// [onLockedTap] can explain how to unlock (Figma's grey tile was a dead end); 10px badge text
/// instead of 7.5px; inactive label Gray 500 for contrast.
class MizQuickAction extends StatefulWidget {
  const MizQuickAction({
    super.key,
    required this.icon,
    required this.label,
    this.onTap,
    this.locked = false,
    this.lockedLabel = 'KYC Required',
    this.onLockedTap,
  });
  final IconData icon;
  final String label;
  final VoidCallback? onTap;
  final bool locked;
  final String lockedLabel;
  final VoidCallback? onLockedTap;

  @override
  State<MizQuickAction> createState() => _MizQuickActionState();
}

class _MizQuickActionState extends State<MizQuickAction> {
  bool _down = false;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    final fg = widget.locked ? MizColors.gray500 : MizColors.primary600;
    return Semantics(
      button: true,
      label: widget.locked ? '${widget.label}, ${widget.lockedLabel}' : widget.label,
      child: GestureDetector(
        onTapDown: (_) => setState(() => _down = true),
        onTapCancel: () => setState(() => _down = false),
        onTapUp: (_) => setState(() => _down = false),
        onTap: () {
          HapticFeedback.lightImpact();
          (widget.locked ? widget.onLockedTap : widget.onTap)?.call();
        },
        child: AnimatedScale(
          scale: _down ? 0.95 : 1,
          duration: motion.fast,
          curve: motion.standard,
          child: Container(
            // minHeight, not a fixed height: the tile grows with large text instead of clipping.
            constraints: const BoxConstraints(minHeight: 74),
            decoration: BoxDecoration(color: MizColors.gray50, borderRadius: BorderRadius.circular(MizRadius.lg)),
            padding: const EdgeInsets.symmetric(horizontal: MizSpacing.s1, vertical: 6),
            alignment: Alignment.center,
            // Stacked in a column so the label and the "KYC Required" badge never overlap
            // (they did with the previous absolute-positioned badge).
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(widget.icon, size: 20, color: fg),
                const SizedBox(height: 2),
                Text(
                  widget.label,
                  style: miz.text.sm.copyWith(color: fg, fontWeight: FontWeight.w500),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                if (widget.locked) ...[
                  const SizedBox(height: 2),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1),
                    decoration: BoxDecoration(
                      color: MizColors.error50,
                      borderRadius: BorderRadius.circular(MizRadius.sm),
                      border: Border.all(color: MizColors.error500, width: 0.5),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(Iconsax.lock_1, size: 9, color: MizColors.error500),
                        const SizedBox(width: 3),
                        Flexible(
                          child: Text(
                            widget.lockedLabel,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: miz.text.xs.copyWith(color: MizColors.error500, fontWeight: FontWeight.w700, height: 1.4),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }
}
