import defaultMdxComponents from "fumadocs-ui/mdx"
import { Accordion, Accordions } from "fumadocs-ui/components/accordion"
import { Step, Steps } from "fumadocs-ui/components/steps"
import { Tab, Tabs } from "fumadocs-ui/components/tabs"
import { TypeTable } from "fumadocs-ui/components/type-table"
import type { MDXComponents } from "mdx/types"
import { BookOpen, Component, Globe, Palette, Rocket, Smartphone, Wallet } from "lucide-react"

import { isPublic } from "@/lib/shared"
import { Command } from "./copy-button"
import { ComponentIndex } from "./component-index"
import { ComponentPreview } from "./component-preview"
import { FlutterMap } from "./flutter-map"
import { ColorPalette, MotionTokens, RadiusScale, ShadowScale, SpacingScale, ThemeColors, TypeScale } from "./foundations"
import { Installation, PmCommand } from "./installation"
import { MobilePreview, Platforms, StoryPreview } from "./live-preview"
import { MobileNote, PartnerIndex } from "./partner-index"
import { RegistryConfig } from "./registry-config"

/** Shown only while the registry is private (token step). */
function PrivateOnly({ children }: { children: React.ReactNode }) {
  return isPublic ? null : <>{children}</>
}

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    Accordion,
    BookOpen,
    Component,
    Globe,
    Palette,
    Rocket,
    Smartphone,
    Wallet,
    Accordions,
    Step,
    Steps,
    Tab,
    Tabs,
    TypeTable,
    Command,
    ComponentIndex,
    MobileNote,
    MobilePreview,
    PartnerIndex,
    Platforms,
    StoryPreview,
    ComponentPreview,
    FlutterMap,
    ColorPalette,
    ThemeColors,
    TypeScale,
    SpacingScale,
    RadiusScale,
    ShadowScale,
    MotionTokens,
    Installation,
    PmCommand,
    PrivateOnly,
    RegistryConfig: () => <RegistryConfig isPublic={isPublic} />,
    ...components,
  } satisfies MDXComponents
}

export const useMDXComponents = getMDXComponents

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>
}
