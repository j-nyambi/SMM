'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import {
  Lightbulb,
  Sparkles,
  Copy,
  Check,
  Loader2,
  Instagram,
  Facebook,
  Twitter,
  Linkedin,
  TrendingUp,
  Target,
  Zap
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';

const platformIcons = {
  instagram: <Instagram className="h-4 w-4" />,
  facebook: <Facebook className="h-4 w-4" />,
  twitter: <Twitter className="h-4 w-4" />,
  linkedin: <Linkedin className="h-4 w-4" />,
};

interface CaptionResult {
  text: string;
  hashtags: string[];
  callToAction?: string;
}

interface ContentIdea {
  title: string;
  description: string;
  contentType: string;
  platforms: string[];
  conceptDetails: string;
  visualSuggestions: string;
  engagementTips: string;
}

export function Planning() {
  // Caption Generator State
  const [captionTopic, setCaptionTopic] = useState('');
  const [captionPlatform, setCaptionPlatform] = useState('instagram');
  const [captionTone, setCaptionTone] = useState('professional');
  const [captionKeywords, setCaptionKeywords] = useState('');
  const [captionAudience, setCaptionAudience] = useState('');
  const [captions, setCaptions] = useState<CaptionResult[]>([]);
  const [captionLoading, setCaptionLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Content Ideas State
  const [industry, setIndustry] = useState('');
  const [goals, setGoals] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['instagram', 'facebook']);
  const [trend, setTrend] = useState('');
  const [contentIdeas, setContentIdeas] = useState<ContentIdea[]>([]);
  const [ideasLoading, setIdeasLoading] = useState(false);

  const handleGenerateCaptions = async () => {
    if (!captionTopic.trim()) {
      toast.error('Please enter a topic');
      return;
    }

    setCaptionLoading(true);
    try {
      const response = await fetch('/api/flows/generateCaptionFlow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: {
            topic: captionTopic,
            platform: captionPlatform,
            tone: captionTone,
            keywords: captionKeywords ? captionKeywords.split(',').map(k => k.trim()) : undefined,
            targetAudience: captionAudience || undefined,
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate captions');
      }

      const result = await response.json();
      setCaptions(result.output.captions);
      toast.success('Captions generated successfully!');
    } catch (error) {
      console.error('Error generating captions:', error);
      toast.error('Failed to generate captions. Please try again.');
    } finally {
      setCaptionLoading(false);
    }
  };

  const handleGenerateIdeas = async () => {
    if (!industry.trim() || !goals.trim()) {
      toast.error('Please fill in industry and goals');
      return;
    }

    setIdeasLoading(true);
    try {
      const response = await fetch('/api/flows/generateContentIdeasFlow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: {
            industry,
            goals,
            platforms: selectedPlatforms,
            trend: trend || undefined,
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate content ideas');
      }

      const result = await response.json();
      setContentIdeas(result.output.ideas);
      toast.success('Content ideas generated successfully!');
    } catch (error) {
      console.error('Error generating content ideas:', error);
      toast.error('Failed to generate content ideas. Please try again.');
    } finally {
      setIdeasLoading(false);
    }
  };

  const copyToClipboard = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      toast.success('Copied to clipboard!');
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (error) {
      toast.error('Failed to copy');
    }
  };

  const togglePlatform = (platform: string) => {
    setSelectedPlatforms(prev =>
      prev.includes(platform)
        ? prev.filter(p => p !== platform)
        : [...prev, platform]
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">Content Planning</h2>
        <p className="text-muted-foreground">
          Use AI to generate creative captions and content ideas for your social media strategy
        </p>
      </div>

      <Tabs defaultValue="captions" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="captions" className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            Caption Generator
          </TabsTrigger>
          <TabsTrigger value="ideas" className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4" />
            Content Ideas
          </TabsTrigger>
        </TabsList>

        {/* Caption Generator Tab */}
        <TabsContent value="captions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-purple-500" />
                AI Caption Generator
              </CardTitle>
              <CardDescription>
                Generate engaging captions tailored to your platform and audience
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="topic">Topic *</Label>
                  <Input
                    id="topic"
                    placeholder="e.g., New product launch, team achievement..."
                    value={captionTopic}
                    onChange={(e) => setCaptionTopic(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="platform">Platform</Label>
                  <Select value={captionPlatform} onValueChange={setCaptionPlatform}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="instagram">Instagram</SelectItem>
                      <SelectItem value="facebook">Facebook</SelectItem>
                      <SelectItem value="twitter">Twitter</SelectItem>
                      <SelectItem value="linkedin">LinkedIn</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tone">Tone</Label>
                  <Select value={captionTone} onValueChange={setCaptionTone}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="professional">Professional</SelectItem>
                      <SelectItem value="casual">Casual</SelectItem>
                      <SelectItem value="friendly">Friendly</SelectItem>
                      <SelectItem value="humorous">Humorous</SelectItem>
                      <SelectItem value="inspirational">Inspirational</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="keywords">Keywords (comma-separated)</Label>
                  <Input
                    id="keywords"
                    placeholder="e.g., innovation, teamwork, success"
                    value={captionKeywords}
                    onChange={(e) => setCaptionKeywords(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="audience">Target Audience (optional)</Label>
                <Input
                  id="audience"
                  placeholder="e.g., Young professionals, tech enthusiasts..."
                  value={captionAudience}
                  onChange={(e) => setCaptionAudience(e.target.value)}
                />
              </div>

              <Button
                onClick={handleGenerateCaptions}
                disabled={captionLoading}
                className="w-full"
              >
                {captionLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Zap className="h-4 w-4 mr-2" />
                    Generate Captions
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Caption Results */}
          {captions.length > 0 && (
            <div className="grid grid-cols-1 gap-4">
              {captions.map((caption, index) => (
                <Card key={index}>
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <p className="flex-1 whitespace-pre-wrap">{caption.text}</p>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => copyToClipboard(caption.text, index)}
                        >
                          {copiedIndex === index ? (
                            <Check className="h-4 w-4 text-green-500" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>

                      {caption.hashtags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {caption.hashtags.map((tag, i) => (
                            <Badge key={i} variant="outline" className="text-blue-600 dark:text-blue-400">
                              #{tag}
                            </Badge>
                          ))}
                        </div>
                      )}

                      {caption.callToAction && (
                        <div className="p-2 bg-muted rounded-md">
                          <p className="text-sm">
                            <strong>CTA:</strong> {caption.callToAction}
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Content Ideas Tab */}
        <TabsContent value="ideas" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-yellow-500" />
                AI Content Idea Generator
              </CardTitle>
              <CardDescription>
                Get creative content concepts and strategies for your campaigns
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="industry">Industry/Niche *</Label>
                  <Input
                    id="industry"
                    placeholder="e.g., Tech startup, Fashion brand, Fitness..."
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="trend">Current Trend/Event (optional)</Label>
                  <Input
                    id="trend"
                    placeholder="e.g., New Year, Product launch, Holiday season..."
                    value={trend}
                    onChange={(e) => setTrend(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="goals">Marketing Goals *</Label>
                <Textarea
                  id="goals"
                  placeholder="e.g., Increase brand awareness, drive website traffic, boost engagement..."
                  value={goals}
                  onChange={(e) => setGoals(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label>Target Platforms</Label>
                <div className="flex flex-wrap gap-2">
                  {['instagram', 'facebook', 'twitter', 'linkedin'].map((platform) => (
                    <Badge
                      key={platform}
                      variant={selectedPlatforms.includes(platform) ? 'default' : 'outline'}
                      className="cursor-pointer"
                      onClick={() => togglePlatform(platform)}
                    >
                      {platformIcons[platform as keyof typeof platformIcons]}
                      <span className="ml-2 capitalize">{platform}</span>
                    </Badge>
                  ))}
                </div>
              </div>

              <Button
                onClick={handleGenerateIdeas}
                disabled={ideasLoading}
                className="w-full"
              >
                {ideasLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Generate Content Ideas
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Content Ideas Results */}
          {contentIdeas.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {contentIdeas.map((idea, index) => (
                <Card key={index}>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{idea.title}</CardTitle>
                        <CardDescription className="mt-1">
                          {idea.description}
                        </CardDescription>
                      </div>
                      <Badge variant="secondary">{idea.contentType}</Badge>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {idea.platforms.map((platform, i) => (
                        <Badge key={i} variant="outline" className="text-xs">
                          {platformIcons[platform as keyof typeof platformIcons]}
                          <span className="ml-1 capitalize">{platform}</span>
                        </Badge>
                      ))}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <h4 className="font-semibold text-sm mb-1 flex items-center gap-1">
                        <Target className="h-3 w-3" /> Concept
                      </h4>
                      <p className="text-sm text-muted-foreground">{idea.conceptDetails}</p>
                    </div>

                    <div>
                      <h4 className="font-semibold text-sm mb-1 flex items-center gap-1">
                        <Sparkles className="h-3 w-3" /> Visual Suggestions
                      </h4>
                      <p className="text-sm text-muted-foreground">{idea.visualSuggestions}</p>
                    </div>

                    <div>
                      <h4 className="font-semibold text-sm mb-1 flex items-center gap-1">
                        <TrendingUp className="h-3 w-3" /> Engagement Tips
                      </h4>
                      <p className="text-sm text-muted-foreground">{idea.engagementTips}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
