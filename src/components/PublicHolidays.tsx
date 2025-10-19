
'use client';

import { useEffect, useState } from 'react';
import {
  getPublicHolidays,
  type HolidaySchema,
} from '@/ai/flows/get-public-holidays';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Loader2, PartyPopper } from 'lucide-react';
import { toast } from 'sonner';
import { z } from 'zod';

interface PublicHolidaysProps {
  year: number;
  month: number;
  country: string;
}

export function PublicHolidays({ year, month, country }: PublicHolidaysProps) {
  const [holidays, setHolidays] = useState<z.infer<typeof HolidaySchema>[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHolidays = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('/api/flows/getPublicHolidaysFlow', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ input: { year, country } }),
        });

        if (!response.ok) {
          throw new Error('Failed to fetch holidays');
        }

        const result = await response.json();
        if (result.output && result.output.holidays) {
          const monthHolidays = result.output.holidays.filter(
            (h: { date: string }) => new Date(h.date).getMonth() === month
          );
          setHolidays(monthHolidays);
        }
      } catch (error) {
        console.error('Error fetching public holidays:', error);
        toast.error('Could not load fun facts and holidays.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchHolidays();
  }, [year, month, country]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PartyPopper className="h-5 w-5 text-yellow-500" />
          Holidays & Observances
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            <p className="ml-2">Loading Holidays...</p>
          </div>
        ) : holidays.length === 0 ? (
          <p className="text-muted-foreground text-center py-4">
            No holidays or observances this month.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {holidays.map((holiday) => (
              <div
                key={holiday.name}
                className="p-4 bg-muted/50 rounded-lg space-y-2"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{holiday.name}</h3>
                  <Badge variant="outline">
                    {new Date(holiday.date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      timeZone: 'UTC',
                    })}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {holiday.funFact}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
