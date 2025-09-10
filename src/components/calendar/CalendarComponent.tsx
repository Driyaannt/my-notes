import React from 'react';
import { Calendar as CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Note } from '../../types';

interface CalendarComponentProps {
    selectedDate: Date | undefined;
    onDateSelect: (date: Date | undefined) => void;
    notes?: Note[];
}

const CalendarComponent: React.FC<CalendarComponentProps> = ({
    selectedDate,
    onDateSelect,
    notes = [],
}) => {
    const hasNotes = (date: Date): boolean => {
        return notes.some(
            (note) => note.date.toDateString() === date.toDateString()
        );
    };

    const getNotesCount = (date: Date): number => {
        return notes.filter(
            (note) => note.date.toDateString() === date.toDateString()
        ).length;
    };

    const isToday = (date: Date): boolean => {
        const today = new Date();
        return date.toDateString() === today.toDateString();
    };

    const isPastDate = (date: Date): boolean => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const checkDate = new Date(date);
        checkDate.setHours(0, 0, 0, 0);
        return checkDate < today;
    };

    return (
        <Card className="shadow-md h-fit">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <CalendarIcon className="h-5 w-5 text-primary" />
                    Kalender
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={onDateSelect}
                    className='rounded-md border shadow-sm'
                    captionLayout='dropdown'
                    modifiers={{
                        withNotes: (day) => hasNotes(day),
                        isToday: (day) => isToday(day),
                        isPast: (day) => isPastDate(day) && !hasNotes(day),
                        pastWithNotes: (day) => isPastDate(day) && hasNotes(day),
                    }}
                    modifiersClassNames={{
                        withNotes: "relative after:content-[''] after:absolute after:bottom-1 after:right-1 after:w-2 after:h-2 after:bg-emerald-500 after:rounded-full after:border after:border-background",
                        isToday: "!bg-red-500 !text-white font-semibold",
                        isPast: "text-gray-400",
                        pastWithNotes: "text-gray-600 font-medium",
                    }}
                    modifiersStyles={{
                        withNotes: {
                            fontWeight: '600',
                        }
                    }}
                    classNames={{
                        day_button: "hover:bg-accent hover:text-accent-foreground",
                        day_today: "!bg-red-500 !text-white font-semibold",
                        day_selected: "!bg-primary !text-primary-foreground font-semibold",
                    }}
                />

                {selectedDate && (
                    <Card className="bg-muted/50">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">
                                        Tanggal dipilih
                                    </p>
                                    <p className="text-foreground font-semibold">
                                        {selectedDate.toLocaleDateString("id-ID", {
                                            weekday: "long",
                                            year: "numeric",
                                            month: "long",
                                            day: "numeric",
                                        })}
                                    </p>
                                    {isToday(selectedDate) && (
                                        <p className="text-xs text-red-600 font-medium mt-1">
                                            Hari ini
                                        </p>
                                    )}
                                </div>
                                {hasNotes(selectedDate) && (
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                                        <span className="text-sm text-primary font-medium">
                                            {getNotesCount(selectedDate)} note{getNotesCount(selectedDate) > 1 ? 's' : ''}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Legend */}
                <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                        <div className="h-2 w-2 rounded-full bg-primary"></div>
                        <span>Dipilih</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="h-2 w-2 rounded-full bg-red-500"></div>
                        <span>Hari ini</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
                        <span>Ada note</span>
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-2 pt-2">
                    <div className="text-center">
                        <div className="text-lg font-semibold text-emerald-600">
                            {notes.length}
                        </div>
                        <div className="text-xs text-gray-600">Total Note</div>
                    </div>
                    <div className="text-center">
                        <div className="text-lg font-semibold text-blue-600">
                            {notes.filter(note => isToday(note.date)).length}
                        </div>
                        <div className="text-xs text-gray-600">Hari Ini</div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default CalendarComponent;