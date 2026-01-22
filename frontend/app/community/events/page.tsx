'use client';

import { useState } from 'react';
import { Calendar, Clock, Users, MapPin, Video, ChevronRight, Plus } from 'lucide-react';

interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  type: 'online' | 'irl';
  attendees: number;
  maxAttendees?: number;
  host: {
    name: string;
    avatar: string;
  };
  image?: string;
  isAttending?: boolean;
}

const mockEvents: Event[] = [
  {
    id: '1',
    title: 'Community AMA Session',
    description: 'Join us for our monthly Ask Me Anything session with the founding team. We will discuss roadmap updates and answer your questions.',
    date: 'Jan 25, 2026',
    time: '6:00 PM UTC',
    type: 'online',
    attendees: 45,
    maxAttendees: 100,
    host: { name: 'Core Team', avatar: 'from-violet-500 to-purple-600' },
    isAttending: true,
  },
  {
    id: '2',
    title: 'NFT Trading Workshop',
    description: 'Learn strategies for buying and selling NFTs on secondary markets. Perfect for beginners and intermediate traders.',
    date: 'Jan 28, 2026',
    time: '4:00 PM UTC',
    type: 'online',
    attendees: 28,
    maxAttendees: 50,
    host: { name: '0x1234...5678', avatar: 'from-orange-500 to-red-600' },
  },
  {
    id: '3',
    title: 'NYC Holder Meetup',
    description: 'In-person meetup for NYC-based holders. Networking, drinks, and good vibes!',
    date: 'Feb 5, 2026',
    time: '7:00 PM EST',
    type: 'irl',
    attendees: 15,
    maxAttendees: 30,
    host: { name: '0xabcd...efgh', avatar: 'from-green-500 to-teal-600' },
  },
];

function EventCard({ event }: { event: Event }) {
  const [isAttending, setIsAttending] = useState(event.isAttending || false);
  const spotsLeft = event.maxAttendees ? event.maxAttendees - event.attendees : null;

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden hover:shadow-md dark:hover:shadow-gray-900/50 transition-shadow">
      {event.image && (
        <div className="h-40 bg-gradient-to-br from-violet-500 to-purple-600" />
      )}
      {!event.image && (
        <div className="h-32 bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-900/30 dark:to-purple-900/30 flex items-center justify-center">
          <Calendar className="w-12 h-12 text-violet-400 dark:text-violet-500" />
        </div>
      )}

      <div className="p-5">
        <div className="flex items-center gap-2 mb-3">
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
            event.type === 'online'
              ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300'
              : 'bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300'
          }`}>
            {event.type === 'online' ? (
              <span className="flex items-center gap-1">
                <Video className="w-3 h-3" />
                Online
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                In Person
              </span>
            )}
          </span>
          {spotsLeft !== null && spotsLeft <= 10 && (
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-orange-100 dark:bg-orange-900/50 text-orange-700 dark:text-orange-300">
              {spotsLeft} spots left
            </span>
          )}
        </div>

        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{event.title}</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">{event.description}</p>

        <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-4">
          <span className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4" />
            {event.date}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            {event.time}
          </span>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${event.host.avatar} flex items-center justify-center`}>
              <span className="text-xs font-bold text-white">
                {event.host.name.slice(0, 2).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Hosted by</p>
              <p className="text-sm font-medium text-gray-900 dark:text-white">{event.host.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
              <Users className="w-4 h-4" />
              {event.attendees}
            </div>
            <button
              onClick={() => setIsAttending(!isAttending)}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                isAttending
                  ? 'bg-violet-100 dark:bg-violet-900/50 text-violet-700 dark:text-violet-300 hover:bg-violet-200 dark:hover:bg-violet-900/70'
                  : 'bg-violet-600 text-white hover:bg-violet-700'
              }`}
            >
              {isAttending ? 'Attending' : 'RSVP'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function EventsPage() {
  const [view, setView] = useState<'upcoming' | 'past'>('upcoming');

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Events</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Discover and join community events</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg font-medium text-sm transition-colors">
          <Plus className="w-4 h-4" />
          Create Event
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-4 mb-6 border-b border-gray-200 dark:border-gray-800">
        <button
          onClick={() => setView('upcoming')}
          className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${
            view === 'upcoming'
              ? 'border-violet-600 text-violet-600 dark:text-violet-400'
              : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          Upcoming
        </button>
        <button
          onClick={() => setView('past')}
          className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${
            view === 'past'
              ? 'border-violet-600 text-violet-600 dark:text-violet-400'
              : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          Past Events
        </button>
      </div>

      {/* Events Grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {mockEvents.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </div>
    </div>
  );
}
