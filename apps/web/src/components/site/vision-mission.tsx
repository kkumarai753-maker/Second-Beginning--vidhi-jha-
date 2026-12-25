"use client";

import { motion } from "motion/react";
import { Eye, Target } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";


export function VisionMission({ vision, visionText, missionText, mission }: { vision: string; visionText?: string; missionText?: string; mission: string[] }) {
  return (
    <Tabs defaultValue="vision" className="items-center">
      <TabsList aria-label="Vision and mission">
        <TabsTrigger value="vision">
          <Eye className="mr-2 size-4" aria-hidden /> Our Vision
        </TabsTrigger>
        <TabsTrigger value="mission">
          <Target className="mr-2 size-4" aria-hidden /> Our Mission
        </TabsTrigger>
      </TabsList>
      <TabsContent value="vision" className="w-full">
        <motion.blockquote
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-4xl text-center font-serif text-3xl leading-snug text-primary sm:text-[2.6rem]"
        >
          “{vision}”
        </motion.blockquote>
        {visionText && <p className="mx-auto mt-6 max-w-3xl text-center text-lg text-muted-foreground">{visionText}</p>}
      </TabsContent>
      <TabsContent value="mission" className="flex w-full flex-col gap-8">
        {missionText && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto flex max-w-4xl flex-col gap-5 text-center"
          >
            {missionText.split(/\n\s*\n/).map((para, i) => (
              <p key={i} className={i === 0 ? "font-serif text-2xl leading-snug text-primary sm:text-3xl" : "text-lg text-muted-foreground"}>
                {para}
              </p>
            ))}
          </motion.div>
        )}
        {mission.length > 0 && (
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]">
          {mission.map((m, i) => (
            <motion.li
              key={m}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="flex flex-col gap-4 rounded-2xl border bg-white p-6"
            >
              <span className="grid size-11 place-items-center rounded-full bg-forest-800 font-bold text-white">{i + 1}</span>
              <span className="text-lg font-bold">{m}</span>
            </motion.li>
          ))}
        </ol>
        )}
      </TabsContent>
    </Tabs>
  );
}
