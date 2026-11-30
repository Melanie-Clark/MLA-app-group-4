import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import SummaryCard from './summaryCard';

describe('SummaryCard Component', () => {
  it('renders the value and supporting text correctly', () => {
    render(
      <SummaryCard
        value="3"
        supportingText="Workouts this week"
        icon={<span data-testid="mock-icon">Icon</span>}
      />
    );

    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('Workouts this week')).toBeInTheDocument();
    expect(screen.getByTestId('mock-icon')).toBeInTheDocument();
  });

  it('falls back to title if supportingText is not provided', () => {
    render(
      <SummaryCard
        title="Fallback Title"
        value="120 mins"
        icon={<span />}
      />
    );

    expect(screen.getByText('120 mins')).toBeInTheDocument();
    expect(screen.getByText('Fallback Title')).toBeInTheDocument();
  });

  it('accommodates a zero value', () => {
    render(
      <SummaryCard
        value="0"
        supportingText="Day streak"
        icon={<span />}
      />
    );

    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('accommodates large values', () => {
    render(
      <SummaryCard
        value="99999 mins"
        supportingText="Total exercise time"
        icon={<span />}
      />
    );

    expect(screen.getByText('99999 mins')).toBeInTheDocument();
  });
});