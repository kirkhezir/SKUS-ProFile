import { Button, Card, Badge, Input, Select, Spinner } from '@/components/ui';
import { GridContainer, PageHeader, Container } from '@/components/layout';
import { StatsCard } from '@/components/dashboard/StatsCard';

// Test component to validate our components work
export function ComponentTest() {
  const selectOptions = [
    { value: 'option1', label: 'Option 1' },
    { value: 'option2', label: 'Option 2' },
  ];

  const testIcon = (
    <svg
      className="w-6 h-6"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
      />
    </svg>
  );

  return (
    <div>
      <PageHeader
        title="Component Test"
        description="Testing our new component library"
        actions={<Button variant="primary">Test Action</Button>}
      />

      <Container>
        <GridContainer cols={4} gap="md">
          <StatsCard
            title="Total Members"
            value="1,234"
            subtitle="Active members"
            icon={testIcon}
            iconColor="blue"
            trend={{
              value: 12,
              direction: 'up',
              label: 'from last month',
            }}
          />

          <Card>
            <Button variant="secondary" size="lg">
              Test Button
            </Button>
            <Badge variant="success">Success</Badge>
            <Spinner size="md" />
          </Card>

          <div>
            <Input
              label="Test Input"
              placeholder="Enter text..."
              helperText="This is a helper text"
            />
          </div>

          <div>
            <Select
              label="Test Select"
              options={selectOptions}
              placeholder="Choose an option"
            />
          </div>
        </GridContainer>
      </Container>
    </div>
  );
}
