import { AppLayout } from "@/components/layout/app-layout";
import { useCreateRepo, RepoInputType } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

const formSchema = z.object({
  name: z.string().min(3, "Repository name must be at least 3 characters").max(100),
  description: z.string().max(500).optional(),
  type: z.nativeEnum(RepoInputType),
  subject: z.string().max(100).optional(),
  isPublic: z.boolean().default(true),
  tags: z.string().optional(),
});

export default function NewRepo() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createRepo = useCreateRepo({
    mutation: {
      onSuccess: (repo) => {
        toast({ title: "Repository created successfully!" });
        queryClient.invalidateQueries({ queryKey: ["/api/repos"] });
        setLocation(`/repo/${repo.id}`);
      },
      onError: (error: any) => {
        toast({ 
          title: "Error creating repository", 
          description: error.message || "Please try again later.",
          variant: "destructive"
        });
      }
    }
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      type: RepoInputType.project,
      subject: "",
      isPublic: true,
      tags: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    const tagsArray = values.tags ? values.tags.split(',').map(t => t.trim()).filter(Boolean) : [];
    createRepo.mutate({
      data: {
        name: values.name,
        description: values.description,
        type: values.type,
        subject: values.subject,
        isPublic: values.isPublic,
        tags: tagsArray,
      }
    });
  }

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Create a new repository</h1>
          <p className="text-muted-foreground mt-1">A repository contains all project files, including the revision history.</p>
        </div>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Repository Details</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Repository name <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. data-structures-notes" {...field} />
                      </FormControl>
                      <FormDescription>Great repository names are short and memorable.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="What is this repository about?" 
                          className="resize-none" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid sm:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Type <span className="text-destructive">*</span></FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value={RepoInputType.assignment}>Assignment</SelectItem>
                            <SelectItem value={RepoInputType.note}>Note</SelectItem>
                            <SelectItem value={RepoInputType.project}>Project</SelectItem>
                            <SelectItem value={RepoInputType.skill}>Skill</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="subject"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Subject / Course Code</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. CS201" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="tags"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tags</FormLabel>
                      <FormControl>
                        <Input placeholder="react, typescript, ui (comma separated)" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="isPublic"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border border-border p-4 bg-muted/30">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Public Repository</FormLabel>
                        <FormDescription>
                          Anyone on the campus can see this repository. You choose who can commit.
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <div className="flex justify-end pt-4 border-t border-border">
                  <Button type="submit" disabled={createRepo.isPending}>
                    {createRepo.isPending ? "Creating..." : "Create repository"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
