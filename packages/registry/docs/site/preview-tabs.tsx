"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/miz/ui/tabs"

/** Preview / Code switch. Blocks get a phone-size frame. */
export function PreviewTabs({ preview, code, phone }: { preview: React.ReactNode; code: React.ReactNode; phone?: boolean }) {
  return (
    <Tabs defaultValue="preview" className="gap-3">
      <TabsList className="w-56">
        <TabsTrigger value="preview">Preview</TabsTrigger>
        <TabsTrigger value="code">Code</TabsTrigger>
      </TabsList>
      <TabsContent value="preview">
        <div
          className={cn(
            "rounded-2xl border bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:16px_16px]",
            phone ? "px-2 py-6 sm:px-6 sm:py-10" : "grid min-h-72 place-items-center p-6 sm:p-10"
          )}
        >
          {phone ? (
            <div className="mx-auto flex h-[760px] w-full max-w-[393px] flex-col overflow-y-auto rounded-[2rem] border bg-background px-4 pt-6 pb-8 shadow-sm [&>*]:flex-1">
              {preview}
            </div>
          ) : (
            <div className="flex w-full justify-center">{preview}</div>
          )}
        </div>
      </TabsContent>
      <TabsContent value="code">{code}</TabsContent>
    </Tabs>
  )
}
