import { useEffect, useId, useMemo, useState } from 'react';
import {
    CartesianGrid,
    Line,
    LineChart,
    ReferenceLine,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from 'recharts';
import { CPI_ANNUAL_AVERAGE, CPI_LATEST, CPI_SOURCE_URL } from '../../data/cpi';

const YEARS = Object.keys(CPI_ANNUAL_AVERAGE).map(Number).sort((a, b) => a - b);
const FIRST_YEAR = YEARS[0];
const LAST_FULL_YEAR = YEARS[YEARS.length - 1];
const TODAY_LABEL = `${CPI_LATEST.month} ${CPI_LATEST.year}`;
const LATEST_MONTH_INDEX = new Date(`${CPI_LATEST.month} 1, ${CPI_LATEST.year}`).getMonth();
// Annual averages sit mid-year; the latest index sits mid-month.
const LATEST_DECIMAL_YEAR = CPI_LATEST.year + (LATEST_MONTH_INDEX + 0.5) / 12;

const DEFAULTS = {
    startYear: 2000,
    startSalary: 50000,
    currentSalary: 75000
};

const SALARY_LIMITS = { min: 0, max: 10000000 };

function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

function parseNumber(value, fallback) {
    const normalizedValue = typeof value === 'string'
        ? value.replace(/[$,\s]/g, '')
        : value;

    if (normalizedValue === '' || normalizedValue === '.') return fallback;

    const parsed = Number(normalizedValue);
    return Number.isFinite(parsed) ? parsed : fallback;
}

function formatCurrency(value) {
    const safeValue = Number.isFinite(value) ? value : 0;
    return safeValue.toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
    });
}

function formatCompactCurrency(value) {
    if (!Number.isFinite(value)) return '$0';

    const abs = Math.abs(value);
    if (abs >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    if (abs >= 1000) return `$${Math.round(value / 1000)}k`;
    return `$${Math.round(value)}`;
}

function formatPercent(value, digits = 1) {
    return `${(value * 100).toFixed(digits)}%`;
}

export default function PaycheckInflationCalculator() {
    const yearSelectId = useId();
    const [startYear, setStartYear] = useState(DEFAULTS.startYear);
    const [startSalary, setStartSalary] = useState(DEFAULTS.startSalary);
    const [currentSalary, setCurrentSalary] = useState(DEFAULTS.currentSalary);

    const result = useMemo(() => {
        const baseCpi = CPI_ANNUAL_AVERAGE[startYear];
        const multiplier = CPI_LATEST.value / baseCpi;
        const todaysDollars = startSalary * multiplier;
        const yearsElapsed = LATEST_DECIMAL_YEAR - (startYear + 0.5);
        const averageInflation = Math.pow(multiplier, 1 / Math.max(yearsElapsed, 1)) - 1;

        const chartData = YEARS
            .filter((year) => year >= startYear)
            .map((year) => ({
                label: String(year),
                needed: startSalary * (CPI_ANNUAL_AVERAGE[year] / baseCpi)
            }));
        chartData.push({ label: TODAY_LABEL, needed: todaysDollars });

        const hasCurrentSalary = currentSalary > 0;
        const realChange = hasCurrentSalary && todaysDollars > 0
            ? currentSalary / todaysDollars - 1
            : null;

        return {
            multiplier,
            todaysDollars,
            averageInflation,
            chartData,
            hasCurrentSalary,
            realChange,
            gap: currentSalary - todaysDollars
        };
    }, [currentSalary, startSalary, startYear]);

    const keepingUp = result.realChange !== null && result.gap >= 0;

    return (
        <div style={{
            backgroundColor: 'var(--bg-card)',
            padding: '1.4rem',
            borderRadius: 'var(--radius)',
            border: '1px solid var(--border)',
            minWidth: 0,
            overflow: 'hidden'
        }}>
            <h3 style={{
                marginBottom: '0.35rem',
                color: 'var(--primary)',
                fontSize: '1.35rem',
                fontWeight: 700,
                letterSpacing: '-0.01em'
            }}>
                Is Your Paycheck Keeping Up With Inflation?
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                Enter a salary from any year since {FIRST_YEAR} to see what it equals in today&apos;s dollars
                ({TODAY_LABEL}), then compare it with what you earn now.
            </p>

            <div style={{
                display: 'grid',
                gap: '1rem',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))'
            }}>
                <div style={{
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)',
                    padding: '0.95rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.9rem',
                    minWidth: 0
                }}>
                    <label htmlFor={yearSelectId} style={{ display: 'grid', gap: '0.35rem' }}>
                        <span style={labelStyle}>Year of the salary</span>
                        <select
                            id={yearSelectId}
                            value={startYear}
                            onChange={(event) => setStartYear(Number(event.target.value))}
                            style={fieldStyle}
                        >
                            {[...YEARS].reverse().map((year) => (
                                <option key={year} value={year}>{year}</option>
                            ))}
                        </select>
                    </label>
                    <MoneyInput
                        label={`Salary in ${startYear}`}
                        value={startSalary}
                        onChange={(value) => setStartSalary(clamp(value, SALARY_LIMITS.min, SALARY_LIMITS.max))}
                    />
                    <MoneyInput
                        label="Your salary today (optional)"
                        value={currentSalary}
                        allowEmpty
                        onChange={(value) => setCurrentSalary(clamp(value, SALARY_LIMITS.min, SALARY_LIMITS.max))}
                    />

                    <div style={{ display: 'grid', gap: '0.65rem' }} aria-live="polite">
                        <MetricCard
                            label={`${formatCurrency(startSalary)} in ${startYear} equals, in ${TODAY_LABEL} dollars`}
                            value={formatCurrency(result.todaysDollars)}
                            emphasis
                        />
                        <MetricCard
                            label={`Prices since ${startYear}`}
                            value={`${result.multiplier.toFixed(2)}x (${formatPercent(result.averageInflation)} a year)`}
                        />
                        {result.realChange !== null && (
                            <div style={{
                                border: `1px solid ${keepingUp ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.4)'}`,
                                backgroundColor: keepingUp ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.1)',
                                borderRadius: '10px',
                                padding: '0.75rem 0.8rem',
                                fontWeight: 600,
                                lineHeight: 1.5
                            }}>
                                {keepingUp
                                    ? `Your pay is keeping up. In real terms you earn ${formatPercent(result.realChange)} more than in ${startYear} (${formatCurrency(result.gap)} a year of extra buying power).`
                                    : `Your pay has fallen behind. To match your ${startYear} buying power you'd need ${formatCurrency(-result.gap)} more a year, a ${formatPercent(-result.gap / Math.max(currentSalary, 1))} raise.`}
                            </div>
                        )}
                    </div>
                </div>

                <div style={{
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)',
                    padding: '0.9rem 0.9rem 0.4rem',
                    minWidth: 0,
                    display: 'flex',
                    flexDirection: 'column'
                }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginBottom: '0.45rem' }}>
                        Salary needed each year to keep the buying power of {formatCurrency(startSalary)} in {startYear}
                    </div>
                    <div style={{ height: '380px', minWidth: 0 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={result.chartData} margin={{ top: 12, right: 12, left: 2, bottom: 8 }}>
                                <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" />
                                <XAxis
                                    dataKey="label"
                                    tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                                    stroke="var(--text-muted)"
                                    minTickGap={24}
                                />
                                <YAxis
                                    tickFormatter={formatCompactCurrency}
                                    tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                                    stroke="var(--text-muted)"
                                    width={56}
                                />
                                <Tooltip
                                    formatter={(value) => [formatCurrency(value), 'Salary needed']}
                                    contentStyle={{
                                        backgroundColor: 'var(--bg-card)',
                                        border: '1px solid var(--border)',
                                        borderRadius: '10px',
                                        color: 'var(--text-main)'
                                    }}
                                />
                                {result.hasCurrentSalary && (
                                    <ReferenceLine
                                        y={currentSalary}
                                        stroke="var(--secondary)"
                                        strokeDasharray="6 4"
                                        label={{ value: 'Your salary today', fill: 'var(--text-muted)', fontSize: 12, position: 'insideTopLeft' }}
                                    />
                                )}
                                <Line
                                    type="monotone"
                                    dataKey="needed"
                                    stroke="var(--primary)"
                                    strokeWidth={2.5}
                                    dot={false}
                                    name="Salary needed"
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginTop: '0.9rem', lineHeight: 1.5 }}>
                Uses the U.S. Consumer Price Index (CPI-U) from the{' '}
                <a href={CPI_SOURCE_URL} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--secondary)', textDecoration: 'underline' }}>
                    Bureau of Labor Statistics
                </a>
                : the {startYear} annual average compared with {TODAY_LABEL}. Salaries are before tax, and your
                personal cost of living may rise faster or slower than the national average. Data runs through {LAST_FULL_YEAR}
                {' '}annual averages plus the latest month.
            </p>
        </div>
    );
}

const labelStyle = { fontSize: '0.88rem', color: 'var(--text-muted)', fontWeight: 600 };

const fieldStyle = {
    width: '100%',
    border: '1px solid var(--border)',
    borderRadius: '10px',
    padding: '0.58rem 0.7rem',
    backgroundColor: 'var(--bg-card)',
    color: 'var(--text-main)',
    fontSize: '0.95rem'
};

function formatInputValue(value) {
    return Number.isFinite(value) && value > 0 ? Math.round(value).toLocaleString('en-US') : '';
}

function MoneyInput({ label, value, onChange, allowEmpty = false }) {
    const [draftValue, setDraftValue] = useState(() => formatInputValue(value));
    const [isFocused, setIsFocused] = useState(false);

    useEffect(() => {
        if (!isFocused) setDraftValue(formatInputValue(value));
    }, [isFocused, value]);

    const commitDraftValue = () => {
        const parsedValue = parseNumber(draftValue, allowEmpty ? 0 : value);
        onChange(parsedValue);
        setDraftValue(formatInputValue(parsedValue));
    };

    return (
        <label style={{ display: 'grid', gap: '0.35rem' }}>
            <span style={labelStyle}>{label}</span>
            <div style={{ position: 'relative' }}>
                <span style={{
                    position: 'absolute',
                    left: '0.65rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                    pointerEvents: 'none',
                    fontWeight: 600
                }}>
                    $
                </span>
                <input
                    aria-label={label}
                    type="text"
                    inputMode="numeric"
                    value={draftValue}
                    placeholder={allowEmpty ? 'Leave blank to skip' : undefined}
                    onChange={(event) => setDraftValue(event.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => {
                        setIsFocused(false);
                        commitDraftValue();
                    }}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter') event.currentTarget.blur();
                    }}
                    style={{ ...fieldStyle, paddingLeft: '1.5rem' }}
                />
            </div>
        </label>
    );
}

function MetricCard({ label, value, emphasis = false }) {
    return (
        <div style={{
            border: '1px solid rgba(16, 185, 129, 0.45)',
            borderRadius: '10px',
            padding: '0.65rem 0.75rem',
            backgroundColor: emphasis ? 'rgba(16, 185, 129, 0.16)' : 'rgba(16, 185, 129, 0.08)'
        }}>
            <div style={{ fontSize: '0.77rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>
                {label}
            </div>
            <div style={{ fontSize: emphasis ? '1.6rem' : '1.15rem', fontWeight: 700, color: 'var(--text-main)' }}>
                {value}
            </div>
        </div>
    );
}
