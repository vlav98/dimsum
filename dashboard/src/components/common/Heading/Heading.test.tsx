import { afterEach, expect, test } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import Heading from './Heading';

afterEach(cleanup);

test('renders the requested heading level and native attributes', () => {
  render(
    <Heading level={4} id="details">
      Details
    </Heading>,
  );
  expect(
    screen.getByRole('heading', { name: 'Details', level: 4 }),
  ).toHaveAttribute('id', 'details');
});
