import type { CollectionConfig } from 'payload';
import { publicWhere } from '../lib/access';
import { DEFAULT_CAPACITY } from '../lib/registrations';

export const Trainings: CollectionConfig = {
  slug: 'trainings',
  admin: {
    useAsTitle: 'date',
    defaultColumns: ['date', 'discipline', 'location', 'registrationCount', 'isDisabled'],
  },
  access: {
    read: publicWhere({ isDisabled: { not_equals: true } }),
  },
  fields: [
    {
      name: 'date',
      type: 'date',
      required: true,
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
          timeIntervals: 15,
        },
      },
    },
    {
      name: 'discipline',
      type: 'select',
      required: true,
      options: [
        { label: 'Schwimmen', value: 'Schwimmen' },
        { label: 'Laufen', value: 'Laufen' },
      ],
    },
    {
      name: 'location',
      type: 'relationship',
      relationTo: 'locations',
      required: true,
    },
    {
      name: 'isDisabled',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Hides this training from the booking form without deleting it.',
      },
    },
    {
      name: 'capacity',
      type: 'number',
      min: 0,
      admin: {
        description: `Maximum number of trial registrations. Leave empty for the default of ${DEFAULT_CAPACITY}.`,
      },
    },
    {
      name: 'registrationCount',
      type: 'number',
      defaultValue: 0,
      min: 0,
      access: {
        read: ({ req: { user } }) => Boolean(user),
      },
      admin: {
        description:
          'Counts up with every registration through the website. Lower it by hand when someone cancels, so the spot becomes available again.',
      },
    },
  ],
};
