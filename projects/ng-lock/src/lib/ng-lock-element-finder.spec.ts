import {
  ngLockElementByComponentProperty,
  ngLockElementByQuerySelector,
  ngLockElementByTargetEventArgument,
} from './ng-lock-element-finder';

describe('ngLockElementByTargetEventArgument', () => {
  it('rejects a call with no arguments to inspect', () => {
    const fn = ngLockElementByTargetEventArgument();
    expect(() => fn(null, null as never)).toThrow(new Error('Method without arguments'));
    expect(() => fn(null, [])).toThrow(new Error('Method without arguments'));
  });

  it('rejects arguments that hold no element', () => {
    const fn = ngLockElementByTargetEventArgument();
    expect(() => fn(null, [{}])).toThrow(new Error('Argument not found'));
  });

  describe('with an explicit index', () => {
    it('rejects a negative index', () => {
      const fn = ngLockElementByTargetEventArgument(-1);
      expect(() => fn(null, [{}])).toThrow(new Error('argsIndex must be grater than or equal 0'));
    });

    it('rejects an index past the end', () => {
      const fn = ngLockElementByTargetEventArgument(2);
      expect(() => fn(null, [{}])).toThrow(new Error('argsIndex grater than arguments length'));
    });

    it('rejects an argument that is neither an element nor an event', () => {
      const fn = ngLockElementByTargetEventArgument(0);
      const message = 'Argument not an HTMLElement or with target, currentTarget property';
      expect(() => fn(null, [{}])).toThrow(new Error(message));
      expect(() => fn(null, [{ target: true }])).toThrow(new Error(message));
      expect(() => fn(null, [{ currentTarget: true }])).toThrow(new Error(message));
    });

    it('accepts an element, a target or a currentTarget', () => {
      const el = document.createElement('div');
      const fn = ngLockElementByTargetEventArgument(0);
      expect(fn(null, [el])).toBe(el);
      expect(fn(null, [{ target: el }])).toBe(el);
      expect(fn(null, [{ currentTarget: el }])).toBe(el);
    });

    it('looks only at the argument it was given', () => {
      const el = document.createElement('div');
      const fn = ngLockElementByTargetEventArgument(1);
      expect(fn(null, [{ target: document.createElement('span') }, el])).toBe(el);
    });
  });

  describe('without an index', () => {
    it('finds the element wherever it sits in the argument list', () => {
      const el = document.createElement('div');
      const fn = ngLockElementByTargetEventArgument();
      expect(fn(null, [{ target: el }])).toBe(el);
      expect(fn(null, [{ currentTarget: el }])).toBe(el);
      expect(fn(null, [el])).toBe(el);
      expect(fn(null, ['noise', 42, { target: el }])).toBe(el);
    });

    it('prefers currentTarget over target, as the event listener would', () => {
      const target = document.createElement('span');
      const currentTarget = document.createElement('button');
      const fn = ngLockElementByTargetEventArgument();
      expect(fn(null, [{ target, currentTarget }])).toBe(currentTarget);
    });
  });
});

describe('ngLockElementByQuerySelector', () => {
  it('requires a selector', () => {
    const fn = ngLockElementByQuerySelector();
    expect(() => fn(null, null as never)).toThrow(new Error('selector is required'));
  });

  it('throws when nothing matches', () => {
    const fn = ngLockElementByQuerySelector('#nothing-matches-this');
    expect(() => fn(null, null as never)).toThrow(new Error('Element not found'));
  });

  it('returns the matched element', () => {
    const fn = ngLockElementByQuerySelector('body');
    expect(fn(null, null as never)).toBe(document.querySelector('body'));
  });
});

describe('ngLockElementByComponentProperty', () => {
  it('requires a property name', () => {
    const fn = ngLockElementByComponentProperty();
    expect(() => fn({}, null as never)).toThrow(new Error('Property is required'));
  });

  it('throws when the property is missing or empty', () => {
    expect(() => ngLockElementByComponentProperty('nope')({}, null as never)).toThrow(
      new Error('Property not found'),
    );
    expect(() => ngLockElementByComponentProperty('test')({ test: null }, null as never)).toThrow(
      new Error('Property not found'),
    );
  });

  it('throws when the property holds something that is not an element', () => {
    const fn = ngLockElementByComponentProperty('test');
    expect(() => fn({ test: { nativeElement: null } }, null as never)).toThrow(
      new Error('Property must be a HTMLElement or object with nativeElement (also HTMLElement)'),
    );
  });

  it('accepts an element directly or wrapped in an ElementRef', () => {
    const el = document.createElement('div');
    const fn = ngLockElementByComponentProperty('test');
    expect(fn({ test: el }, null as never)).toBe(el);
    expect(fn({ test: { nativeElement: el } }, null as never)).toBe(el);
  });
});
