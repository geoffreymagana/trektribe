# TrekTribe UI Components

A comprehensive, responsive design system built with React and Tailwind CSS for the TrekTribe platform.

## Components

### Button

Versatile button component with multiple variants and sizes.

```jsx
import { Button } from './components/ui';

<Button variant="primary" size="md" onClick={handleClick}>
  Click Me
</Button>
```

**Props:**
- `variant`: 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'danger'
- `size`: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
- `fullWidth`: boolean
- `disabled`: boolean
- `loading`: boolean
- `type`: 'button' | 'submit' | 'reset'

### Card

Flexible card container with header, content, and footer sections.

```jsx
import { Card } from './components/ui';

<Card variant="elevated" hover>
  <Card.Header>
    <Card.Title>Card Title</Card.Title>
    <Card.Description>Card description</Card.Description>
  </Card.Header>
  <Card.Content>
    Content goes here
  </Card.Content>
  <Card.Footer>
    <Button>Action</Button>
  </Card.Footer>
</Card>
```

**Props:**
- `variant`: 'default' | 'elevated' | 'outlined' | 'flat'
- `padding`: 'none' | 'sm' | 'md' | 'lg' | 'xl'
- `hover`: boolean

### Input

Form input component with label, error states, and icons.

```jsx
import { Input } from './components/ui';

<Input
  label="Email"
  type="email"
  placeholder="Enter email"
  error="Invalid email"
  helperText="We'll never share your email"
  leftIcon={<SearchIcon />}
/>
```

**Props:**
- `label`: string
- `type`: string
- `error`: string
- `helperText`: string
- `fullWidth`: boolean
- `size`: 'sm' | 'md' | 'lg'
- `leftIcon`: ReactNode
- `rightIcon`: ReactNode

### Select

Dropdown select component with label and error states.

```jsx
import { Select } from './components/ui';

<Select
  label="Event Type"
  placeholder="Select type"
  options={[
    { value: 'hike', label: 'Hike' },
    { value: 'marathon', label: 'Marathon' }
  ]}
/>
```

**Props:**
- `label`: string
- `options`: Array<{ value: string, label: string, disabled?: boolean }>
- `error`: string
- `helperText`: string
- `fullWidth`: boolean
- `size`: 'sm' | 'md' | 'lg'

### Modal

Accessible modal dialog with header, body, and footer sections.

```jsx
import { Modal } from './components/ui';

<Modal isOpen={isOpen} onClose={handleClose} size="md">
  <Modal.Header>
    <Modal.Title>Modal Title</Modal.Title>
  </Modal.Header>
  <Modal.Body>
    Modal content
  </Modal.Body>
  <Modal.Footer>
    <Button onClick={handleClose}>Close</Button>
  </Modal.Footer>
</Modal>
```

**Props:**
- `isOpen`: boolean
- `onClose`: function
- `size`: 'sm' | 'md' | 'lg' | 'xl' | 'full'
- `closeOnOverlayClick`: boolean
- `showCloseButton`: boolean

### Skeleton

Loading skeleton components for async content.

```jsx
import { Skeleton, CardSkeleton, EventCardSkeleton } from './components/ui';

<Skeleton variant="text" count={3} />
<CardSkeleton />
<EventCardSkeleton />
```

**Props:**
- `variant`: 'text' | 'title' | 'avatar' | 'rectangular' | 'circular'
- `width`: string | number
- `height`: string | number
- `count`: number

### Badge

Small label component for tags and status indicators.

```jsx
import { Badge } from './components/ui';

<Badge variant="success">Active</Badge>
```

**Props:**
- `variant`: 'default' | 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'danger' | 'info'
- `size`: 'sm' | 'md' | 'lg'

### Container

Responsive container with max-width constraints.

```jsx
import { Container } from './components/ui';

<Container size="default">
  Content
</Container>
```

**Props:**
- `size`: 'sm' | 'default' | 'lg' | 'full'

### Grid

Responsive grid layout component.

```jsx
import { Grid } from './components/ui';

<Grid cols={{ xs: 1, sm: 2, md: 3, lg: 4 }} gap={4}>
  <div>Item 1</div>
  <div>Item 2</div>
</Grid>
```

**Props:**
- `cols`: number | { xs?: number, sm?: number, md?: number, lg?: number, xl?: number }
- `gap`: number

## Toast Notifications

Global toast notification system with context and hook.

```jsx
import { useToast } from './context/ToastContext';

function MyComponent() {
  const toast = useToast();

  const handleSuccess = () => {
    toast.success('Operation successful!');
  };

  const handleError = () => {
    toast.error('Something went wrong!', 10000); // Custom duration
  };

  return (
    <Button onClick={handleSuccess}>Show Toast</Button>
  );
}
```

**Methods:**
- `toast.success(message, duration?)`: Show success toast
- `toast.error(message, duration?)`: Show error toast
- `toast.warning(message, duration?)`: Show warning toast
- `toast.info(message, duration?)`: Show info toast

## Responsive Design

All components are built with mobile-first responsive design:

- **Breakpoints:**
  - `sm`: 640px
  - `md`: 768px
  - `lg`: 1024px
  - `xl`: 1280px

- **Responsive Text Utilities:**
  - `text-responsive-xs`: xs on mobile, sm on desktop
  - `text-responsive-sm`: sm on mobile, base on desktop
  - `text-responsive-base`: base on mobile, lg on desktop
  - `text-responsive-lg`: lg on mobile, xl on tablet, 2xl on desktop
  - `text-responsive-xl`: xl on mobile, 2xl on tablet, 3xl on desktop
  - `text-responsive-2xl`: 2xl on mobile, 3xl on tablet, 4xl on desktop

## Theme Colors

Custom color palette configured in Tailwind:

- **Primary**: Green shades (outdoor/nature theme)
- **Secondary**: Red shades (accent/alerts)
- **Accent**: Blue shades (interactive elements)
- **Neutral**: Gray shades (text/backgrounds)

## Usage Example

```jsx
import React, { useState } from 'react';
import { Button, Card, Input, Modal, Container, Grid } from './components/ui';
import { useToast } from './context/ToastContext';

function EventList() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const toast = useToast();

  const handleSave = () => {
    toast.success('Event saved successfully!');
    setIsModalOpen(false);
  };

  return (
    <Container>
      <Grid cols={{ xs: 1, sm: 2, lg: 3 }} gap={6}>
        <Card variant="elevated" hover>
          <Card.Header>
            <Card.Title>Mountain Hike</Card.Title>
            <Card.Description>Challenging trail</Card.Description>
          </Card.Header>
          <Card.Content>
            <p>Join us for an amazing mountain adventure!</p>
          </Card.Content>
          <Card.Footer>
            <Button onClick={() => setIsModalOpen(true)}>
              Register
            </Button>
          </Card.Footer>
        </Card>
      </Grid>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <Modal.Header>
          <Modal.Title>Register for Event</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Input label="Full Name" placeholder="Enter your name" />
          <Input label="Email" type="email" placeholder="Enter your email" />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Register</Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}
```

## Component Showcase

Visit `/showcase` route to see all components in action with interactive examples.
