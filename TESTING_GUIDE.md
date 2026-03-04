# Testing Guide for Turnly-Chama

## Overview
This guide explains how to run and write tests for the Turnly-Chama application.

## Running Tests

### Run all tests
```bash
npm test
```

### Run tests in watch mode
```bash
npm test -- --watch
```

### Run tests with UI
```bash
npm run test:ui
```

### Run tests with coverage
```bash
npm run test:coverage
```

### Run specific test file
```bash
npm test -- chama-state-machine.test.ts
```

## Test Structure

Tests are located alongside the files they test:
- `client/src/lib/chama-state-machine.test.ts`
- `client/src/lib/payout-engine.test.ts`
- `client/src/lib/member-state-machine.test.ts`

## Writing Tests

### Unit Test Example

```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ChamaStateMachine } from '../chama-state-machine';

describe('ChamaStateMachine', () => {
  beforeEach(() => {
    // Reset mocks before each test
    vi.clearAllMocks();
  });

  it('should activate a chama with minimum 2 active members', async () => {
    // Arrange
    const chamaId = 1;
    const actorUserId = 'user-123';

    // Act
    const result = await ChamaStateMachine.activate(chamaId, actorUserId);

    // Assert
    expect(result.success).toBe(true);
    expect(result.newState).toBe('active');
  });
});
```

### Component Test Example

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Button } from '../button';

describe('Button', () => {
  it('should render button with text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('should call onClick when clicked', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Click me</Button>);
    
    fireEvent.click(screen.getByText('Click me'));
    expect(onClick).toHaveBeenCalledOnce();
  });
});
```

## Test Coverage Goals

- **State Machines**: 100% coverage
- **Payout Engine**: 100% coverage
- **Utility Functions**: 90%+ coverage
- **Components**: 70%+ coverage
- **Overall**: 70%+ coverage

## Mocking

### Supabase Client
The Supabase client is automatically mocked in `client/src/test/setup.ts`.

### Custom Mocks
```typescript
vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn().mockResolvedValue({ data: [], error: null }),
    })),
  },
}));
```

## Best Practices

1. **Test behavior, not implementation**
2. **Use descriptive test names**
3. **Follow AAA pattern** (Arrange, Act, Assert)
4. **Mock external dependencies**
5. **Test edge cases and error scenarios**
6. **Keep tests isolated and independent**

## CI/CD Integration

Add to your CI pipeline:
```yaml
- name: Run tests
  run: npm test

- name: Check coverage
  run: npm run test:coverage
```

## Troubleshooting

### Tests not running
- Ensure all dependencies are installed: `npm install`
- Check Vitest config: `vitest.config.ts`

### Mocks not working
- Verify mock setup in `client/src/test/setup.ts`
- Clear mock cache: `vi.clearAllMocks()`

### Coverage not accurate
- Check coverage configuration in `vitest.config.ts`
- Ensure test files match the include pattern
