import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';

/// Round avatar: photo, else initials on a tint picked from the name, else an icon.
/// Figma: Components › avatar.
class MizAvatar extends StatelessWidget {
  const MizAvatar({super.key, this.name, this.image, this.icon, this.size = 40, this.statusColor});
  final String? name;
  final ImageProvider? image;
  final IconData? icon;
  final double size;

  /// Small dot on the bottom end corner (e.g. online, verified).
  final Color? statusColor;

  static const _tints = [
    (MizColors.primary50, MizColors.primary600),
    (MizColors.secondary50, MizColors.secondary800),
    (MizColors.success50, MizColors.success700),
    (MizColors.warning50, MizColors.warning700),
    (MizColors.gray100, MizColors.gray700),
  ];

  /// "Yacine Haired" → "YH".
  static String initialsOf(String name) {
    final parts = name.trim().split(RegExp(r'\s+')).where((p) => p.isNotEmpty).toList();
    if (parts.isEmpty) return '?';
    final first = parts.first.characters.first;
    final last = parts.length > 1 ? parts.last.characters.first : '';
    return (first + last).toUpperCase();
  }

  @override
  Widget build(BuildContext context) {
    final tint = _tints[(name ?? '').codeUnits.fold<int>(0, (a, b) => a + b) % _tints.length];
    Widget child;
    if (image != null) {
      child = CircleAvatar(radius: size / 2, backgroundImage: image, backgroundColor: MizColors.gray100);
    } else {
      child = Container(
        width: size,
        height: size,
        alignment: Alignment.center,
        decoration: BoxDecoration(color: tint.$1, shape: BoxShape.circle),
        child: name != null
            ? Text(
                initialsOf(name!),
                style: context.miz.text.md.copyWith(fontSize: size * 0.36, fontWeight: FontWeight.w600, color: tint.$2),
              )
            : Icon(icon ?? Icons.person_outline, size: size * 0.5, color: tint.$2),
      );
    }
    return Semantics(
      label: name,
      image: true,
      excludeSemantics: true,
      child: SizedBox(
        width: size,
        height: size,
        child: Stack(
          clipBehavior: Clip.none,
          children: [
            child,
            if (statusColor != null)
              PositionedDirectional(
                end: 0,
                bottom: 0,
                child: Container(
                  width: size * 0.28,
                  height: size * 0.28,
                  decoration: BoxDecoration(
                    color: statusColor,
                    shape: BoxShape.circle,
                    border: Border.all(color: MizColors.white, width: 2),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

/// Square-ish brand mark for billers, operators and banks. Draws initials on the brand color
/// so the design system ships no third-party logos; pass [logo] to use a real one.
class MizBrandMark extends StatelessWidget {
  const MizBrandMark({super.key, required this.name, this.color = MizColors.primary600, this.logo, this.size = 40, this.circle = false});
  final String name;
  final Color color;
  final Widget? logo;
  final double size;
  final bool circle;

  @override
  Widget build(BuildContext context) {
    final fg = ThemeData.estimateBrightnessForColor(color) == Brightness.dark ? MizColors.white : MizColors.gray900;
    return Semantics(
      label: name,
      excludeSemantics: true,
      child: Container(
        width: size,
        height: size,
        alignment: Alignment.center,
        clipBehavior: Clip.antiAlias,
        decoration: BoxDecoration(
          color: logo == null ? color : MizColors.white,
          shape: circle ? BoxShape.circle : BoxShape.rectangle,
          borderRadius: circle ? null : BorderRadius.circular(size * 0.22),
        ),
        child:
            logo ??
            Text(
              MizAvatar.initialsOf(name),
              style: context.miz.text.md.copyWith(fontSize: size * 0.34, fontWeight: FontWeight.w700, color: fg),
            ),
      ),
    );
  }
}

/// A person the user can pick (Send Money › Recent Recipients).
@immutable
class MizPerson {
  const MizPerson({required this.name, this.id, this.phone, this.image});
  final String name;
  final String? id;
  final String? phone;
  final ImageProvider? image;
}

/// Horizontal row of recent recipients (avatar + first name); staggered entrance.
class MizRecentRecipients extends StatelessWidget {
  const MizRecentRecipients({super.key, required this.people, this.onSelected, this.title = 'Recent Recipients'});
  final List<MizPerson> people;
  final ValueChanged<MizPerson>? onSelected;
  final String? title;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final reduced = MizMotion.of(context).reduced;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (title != null) ...[
          Text(
            title!,
            style: miz.text.lg.copyWith(fontWeight: FontWeight.w500, color: MizColors.gray900),
          ),
          const SizedBox(height: MizSpacing.s3),
        ],
        SizedBox(
          height: 76,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            itemCount: people.length,
            separatorBuilder: (_, _) => const SizedBox(width: MizSpacing.s3),
            itemBuilder: (context, i) {
              final p = people[i];
              final item = InkWell(
                borderRadius: BorderRadius.circular(MizRadius.lg),
                onTap: onSelected == null ? null : () => onSelected!(p),
                child: SizedBox(
                  width: 72,
                  child: Column(
                    children: [
                      MizAvatar(name: p.name, image: p.image, size: 44),
                      const SizedBox(height: MizSpacing.s1),
                      Text(
                        p.name,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        textAlign: TextAlign.center,
                        style: miz.text.sm.copyWith(color: MizColors.gray800),
                      ),
                    ],
                  ),
                ),
              );
              return reduced ? item : item.animate(delay: (40 * i).ms).fadeIn(duration: 220.ms).slideX(begin: 0.15, end: 0);
            },
          ),
        ),
      ],
    );
  }
}

/// Contact row (Send Money › Contact): avatar, name, phone or ID, optional trailing.
class MizContactTile extends StatelessWidget {
  const MizContactTile({super.key, required this.person, this.onTap, this.trailing, this.selected = false});
  final MizPerson person;
  final VoidCallback? onTap;
  final Widget? trailing;
  final bool selected;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    return AnimatedContainer(
      duration: motion.base,
      decoration: BoxDecoration(color: selected ? MizColors.primary50 : Colors.transparent, borderRadius: BorderRadius.circular(MizRadius.lg)),
      child: ListTile(
        onTap: onTap,
        selected: selected,
        contentPadding: const EdgeInsets.symmetric(horizontal: MizSpacing.s2),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(MizRadius.lg)),
        leading: MizAvatar(name: person.name, image: person.image),
        title: Text(
          person.name,
          style: miz.text.md.copyWith(fontWeight: FontWeight.w500, color: MizColors.gray900),
        ),
        subtitle: (person.phone ?? person.id) == null
            ? null
            : Text(person.phone ?? 'ID : ${person.id}', style: miz.text.sm.copyWith(color: MizSemanticColors.textMuted)),
        trailing: trailing,
      ),
    );
  }
}
