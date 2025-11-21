import React, { useState } from 'react';
import {
  Button,
  Card,
  Input,
  Select,
  Modal,
  Skeleton,
  CardSkeleton,
  EventCardSkeleton,
  Container,
  Grid,
  Badge,
} from '../components/ui';
import { useToast } from '../context/ToastContext';

const ComponentShowcase = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();

  const handleToastDemo = (type) => {
    toast[type](`This is a ${type} toast notification!`);
  };

  return (
    <Container className="py-8">
      <div className="space-y-12">
        {/* Header */}
        <div>
          <h1 className="text-responsive-2xl font-bold text-neutral-900 mb-2">
            TrekTribe UI Components
          </h1>
          <p className="text-responsive-base text-neutral-600">
            Responsive design system with reusable components
          </p>
        </div>

        {/* Buttons */}
        <section>
          <h2 className="text-responsive-xl font-semibold text-neutral-900 mb-4">
            Buttons
          </h2>
          <Card>
            <div className="space-y-4">
              <div className="flex flex-wrap gap-3">
                <Button variant="primary">Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="accent">Accent</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="danger">Danger</Button>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button size="xs">Extra Small</Button>
                <Button size="sm">Small</Button>
                <Button size="md">Medium</Button>
                <Button size="lg">Large</Button>
                <Button size="xl">Extra Large</Button>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button loading>Loading</Button>
                <Button disabled>Disabled</Button>
                <Button fullWidth>Full Width</Button>
              </div>
            </div>
          </Card>
        </section>

        {/* Cards */}
        <section>
          <h2 className="text-responsive-xl font-semibold text-neutral-900 mb-4">
            Cards
          </h2>
          <Grid cols={{ xs: 1, sm: 2, lg: 3 }}>
            <Card variant="default">
              <Card.Header>
                <Card.Title>Default Card</Card.Title>
                <Card.Description>With border and shadow</Card.Description>
              </Card.Header>
              <Card.Content>
                <p className="text-neutral-600">
                  This is a default card with standard styling.
                </p>
              </Card.Content>
            </Card>

            <Card variant="elevated" hover>
              <Card.Header>
                <Card.Title>Elevated Card</Card.Title>
                <Card.Description>With hover effect</Card.Description>
              </Card.Header>
              <Card.Content>
                <p className="text-neutral-600">
                  Hover over this card to see the effect.
                </p>
              </Card.Content>
            </Card>

            <Card variant="outlined">
              <Card.Header>
                <Card.Title>Outlined Card</Card.Title>
                <Card.Description>With thick border</Card.Description>
              </Card.Header>
              <Card.Content>
                <p className="text-neutral-600">
                  This card has a prominent outline.
                </p>
              </Card.Content>
              <Card.Footer>
                <Button size="sm">Action</Button>
              </Card.Footer>
            </Card>
          </Grid>
        </section>

        {/* Form Inputs */}
        <section>
          <h2 className="text-responsive-xl font-semibold text-neutral-900 mb-4">
            Form Inputs
          </h2>
          <Card>
            <div className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                placeholder="Enter your email"
                helperText="We'll never share your email"
              />
              <Input
                label="Password"
                type="password"
                placeholder="Enter password"
                error="Password must be at least 8 characters"
              />
              <Input
                label="Search"
                placeholder="Search events..."
                leftIcon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                }
              />
              <Select
                label="Event Type"
                placeholder="Select event type"
                options={[
                  { value: 'hike', label: 'Hike' },
                  { value: 'marathon', label: 'Marathon' },
                  { value: 'bike-ride', label: 'Bike Ride' },
                  { value: 'mountain-climb', label: 'Mountain Climb' },
                ]}
              />
            </div>
          </Card>
        </section>

        {/* Badges */}
        <section>
          <h2 className="text-responsive-xl font-semibold text-neutral-900 mb-4">
            Badges
          </h2>
          <Card>
            <div className="flex flex-wrap gap-2">
              <Badge variant="default">Default</Badge>
              <Badge variant="primary">Primary</Badge>
              <Badge variant="secondary">Secondary</Badge>
              <Badge variant="accent">Accent</Badge>
              <Badge variant="success">Success</Badge>
              <Badge variant="warning">Warning</Badge>
              <Badge variant="danger">Danger</Badge>
              <Badge variant="info">Info</Badge>
            </div>
          </Card>
        </section>

        {/* Modal */}
        <section>
          <h2 className="text-responsive-xl font-semibold text-neutral-900 mb-4">
            Modal
          </h2>
          <Card>
            <Button onClick={() => setIsModalOpen(true)}>Open Modal</Button>
          </Card>

          <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
            <Modal.Header>
              <Modal.Title>Example Modal</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <p className="text-neutral-600">
                This is a responsive modal component with customizable sizes and behaviors.
              </p>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={() => setIsModalOpen(false)}>Confirm</Button>
            </Modal.Footer>
          </Modal>
        </section>

        {/* Toast Notifications */}
        <section>
          <h2 className="text-responsive-xl font-semibold text-neutral-900 mb-4">
            Toast Notifications
          </h2>
          <Card>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => handleToastDemo('success')}>Success Toast</Button>
              <Button onClick={() => handleToastDemo('error')}>Error Toast</Button>
              <Button onClick={() => handleToastDemo('warning')}>Warning Toast</Button>
              <Button onClick={() => handleToastDemo('info')}>Info Toast</Button>
            </div>
          </Card>
        </section>

        {/* Loading Skeletons */}
        <section>
          <h2 className="text-responsive-xl font-semibold text-neutral-900 mb-4">
            Loading Skeletons
          </h2>
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-medium text-neutral-900 mb-3">Card Skeleton</h3>
              <CardSkeleton />
            </div>
            <div>
              <h3 className="text-lg font-medium text-neutral-900 mb-3">Event Card Skeleton</h3>
              <Grid cols={{ xs: 1, sm: 2, lg: 3 }}>
                <EventCardSkeleton />
                <EventCardSkeleton />
                <EventCardSkeleton />
              </Grid>
            </div>
            <div>
              <h3 className="text-lg font-medium text-neutral-900 mb-3">Text Skeleton</h3>
              <Card>
                <Skeleton variant="title" className="mb-4" />
                <Skeleton count={3} />
              </Card>
            </div>
          </div>
        </section>

        {/* Responsive Grid */}
        <section>
          <h2 className="text-responsive-xl font-semibold text-neutral-900 mb-4">
            Responsive Grid
          </h2>
          <Grid cols={{ xs: 1, sm: 2, md: 3, lg: 4 }}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
              <Card key={num} variant="elevated">
                <div className="text-center py-8">
                  <p className="text-2xl font-bold text-primary-600">Item {num}</p>
                </div>
              </Card>
            ))}
          </Grid>
        </section>
      </div>
    </Container>
  );
};

export default ComponentShowcase;
