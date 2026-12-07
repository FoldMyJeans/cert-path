import { describe, expect, it } from 'vitest';
import { board } from '../content/board';
import { factsBoard } from '../content/facts-board';
import { contentGates } from './gates';
import { score, space, withChange } from './launch';

contentGates(board, factsBoard);

describe('The Depot Board launch', () => {
  const spec = board.launch;
  const sp = space(spec);
  const par = { board: 'view', creds: 'owner', send: 'schedule', plan: 'arima' };

  it('has 120 designs, 2 of which pass every check', () => {
    expect(sp.all.length).toBe(120);
    expect(sp.best.length).toBe(2);
  });

  it('par is Data Studio on one view, owner\'s credentials, a 5:45 schedule and ARIMA_PLUS, at $70', () => {
    expect(sp.par).toBe(70);
    const s = score(spec, sp, par);
    expect(s.par).toBe(true);
    expect(s.passed).toBe(4);
  });

  it('trap: Looker passes every check but sits $890 above par', () => {
    const s = score(spec, sp, { board: 'looker', creds: null, send: 'schedule', plan: 'arima' });
    expect(s.passed).toBe(4);
    expect(s.par).toBe(false);
    expect(s.v.bill - sp.par).toBe(890);
  });

  it('trap: AI.FORECAST, the most managed forecast, fails Gus on holidays', () => {
    const s = score(spec, sp, { ...par, plan: 'aiforecast' });
    expect(s.v.marks.gus?.ok).toBe(false);
  });

  it('trap: sending it by hand is on time but fails Nell', () => {
    const v = spec.judge({ ...par, send: 'hand' });
    expect(v.marks.gus?.ok).toBe(true);
    expect(v.marks.nell?.ok).toBe(false);
  });

  it('trap: giving Ines table access loads the board but fails Ines', () => {
    expect(spec.judge({ ...par, creds: 'grant' }).marks.ines?.ok).toBe(false);
  });

  it('change order: any slice moves par to Looker', () => {
    const c = withChange(spec, board.changes![0]);
    const cs = space(c);
    expect(cs.best.length).toBe(1);
    expect(cs.par).toBe(960);
    expect(score(c, cs, par).passed).toBeLessThan(4);
  });
});
