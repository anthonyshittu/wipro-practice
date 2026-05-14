import { useState } from 'react';

export default function Prototypal() {
  const [log, setLog] = useState<string[]>([]);

  function addLog(msg: string) {
    setLog(prev => [msg, ...prev].slice(0, 10));
  }

  function demoChain() {
    function Animal(this: { name: string; sound: string }, name: string, sound: string) {
      this.name = name;
      this.sound = sound;
    }
    (Animal.prototype as { speak: () => string }).speak = function (this: { name: string; sound: string }) {
      return `${this.name} says ${this.sound}`;
    };

    function Dog(this: { name: string; sound: string; breed: string }, name: string, breed: string) {
      Animal.call(this, name, 'Woof');
      this.breed = breed;
    }
    Dog.prototype = Object.create(Animal.prototype);
    Dog.prototype.constructor = Dog;
    (Dog.prototype as { fetch: () => string }).fetch = function (this: { name: string }) {
      return `${this.name} fetches the ball!`;
    };

    const d = new (Dog as unknown as new (n: string, b: string) => { name: string; sound: string; breed: string; speak: () => string; fetch: () => string })('Rex', 'Labrador');
    addLog(`d.speak() → "${d.speak()}"`);
    addLog(`d.fetch() → "${d.fetch()}"`);
    addLog(`d instanceof Dog → ${d instanceof Dog}`);
    addLog(`d instanceof Animal → ${d instanceof Animal}`);
  }

  function demoObjectCreate() {
    const vehicleProto = {
      describe(this: { make: string; model: string }) { return `${this.make} ${this.model}`; },
    };
    const car: typeof vehicleProto & { make: string; model: string } =
      Object.assign(Object.create(vehicleProto), { make: 'Toyota', model: 'Yaris' });
    addLog(`Object.create — car.describe() → "${car.describe()}"`);
    addLog(`Object.getPrototypeOf(car) === vehicleProto → ${Object.getPrototypeOf(car) === vehicleProto}`);
  }

  function demoClass() {
    class Animal {
      name: string;
      sound: string;
      constructor(name: string, sound: string) {
        this.name = name;
        this.sound = sound;
      }
      speak() { return `${this.name} says ${this.sound}`; }
    }

    class Dog extends Animal {
      breed: string;
      constructor(name: string, breed: string) {
        super(name, 'Woof');
        this.breed = breed;
      }
      fetch() { return `${this.name} fetches the ball!`; }
    }

    const d = new Dog('Rex', 'Labrador');
    addLog(`class Dog — d.speak() → "${d.speak()}"`);
    addLog(`class Dog — d.fetch() → "${d.fetch()}"`);
    addLog(`class is syntactic sugar: typeof Dog → "${typeof Dog}"`);
  }

  function demoHasOwn() {
    const proto = { inherited: true };
    const obj = Object.assign(Object.create(proto), { own: true });
    addLog(`'own' in obj → ${('own' in obj)} (includes prototype chain)`);
    addLog(`Object.hasOwn(obj, 'own') → ${Object.hasOwn(obj, 'own')}`);
    addLog(`Object.hasOwn(obj, 'inherited') → ${Object.hasOwn(obj, 'inherited')}`);
    addLog(`'inherited' in obj → ${'inherited' in obj}`);
  }

  return (
    <div>
      <h1>Prototypal Inheritance</h1>
      <p className="subtitle">JavaScript's inheritance model — every object has a prototype chain. Classes are syntactic sugar on top.</p>

      <div className="card">
        <span className="section-label label-explain">The prototype chain</span>
        <p>Every object in JavaScript has a hidden <code>[[Prototype]]</code> link. When you access a property, the engine walks up the chain until it finds it or reaches <code>null</code>.</p>
        <pre><code>{`// The chain for a Dog instance:
dog → Dog.prototype → Animal.prototype → Object.prototype → null

// Property lookup:
dog.speak()
// Not on dog itself → check Dog.prototype → not there
// → check Animal.prototype → found! ✅`}</code></pre>

        <h2>Three ways to set up inheritance</h2>
        <div style={{ display: 'grid', gap: 12, marginTop: 8 }}>
          {[
            {
              title: '1. Constructor functions (old-school)',
              color: 'var(--color-text-muted)',
              code: `function Animal(name) { this.name = name; }
Animal.prototype.speak = function() { return this.name; };

function Dog(name) { Animal.call(this, name); }
Dog.prototype = Object.create(Animal.prototype);
Dog.prototype.constructor = Dog;`,
            },
            {
              title: '2. Object.create (pure prototype)',
              color: 'var(--color-primary)',
              code: `const animalProto = { speak() { return this.name; } };
const dog = Object.assign(Object.create(animalProto), { name: 'Rex' });`,
            },
            {
              title: '3. class (syntactic sugar — preferred)',
              color: 'var(--color-success)',
              code: `class Animal {
  constructor(name) { this.name = name; }
  speak() { return this.name; }
}

class Dog extends Animal {
  constructor(name) { super(name); }
  fetch() { return \`\${this.name} fetches!\`; }
}`,
            },
          ].map(item => (
            <div key={item.title} style={{ background: 'var(--color-code-bg)', borderRadius: 6, padding: 14, borderLeft: `3px solid ${item.color}` }}>
              <strong style={{ color: item.color, fontSize: 13 }}>{item.title}</strong>
              <pre style={{ margin: '8px 0 0', fontSize: 12 }}><code>{item.code}</code></pre>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <span className="section-label label-demo">Interactive Demo</span>
        <div className="btn-row" style={{ flexWrap: 'wrap' }}>
          <button className="btn-ghost" onClick={demoChain}>Constructor fn + prototype chain</button>
          <button className="btn-ghost" onClick={demoObjectCreate}>Object.create</button>
          <button className="btn-ghost" onClick={demoClass}>class (sugar)</button>
          <button className="btn-ghost" onClick={demoHasOwn}>hasOwn vs in</button>
          <button className="btn-ghost" style={{ color: 'var(--color-error)' }} onClick={() => setLog([])}>Clear</button>
        </div>
        <div className="log" style={{ marginTop: 16 }}>
          {log.length === 0 && <div className="log-entry">Click a demo above...</div>}
          {log.map((entry, i) => (
            <div key={i} className="log-entry" style={{ color: i === 0 ? 'var(--color-success)' : 'var(--color-text-muted)', fontFamily: 'var(--font-mono)', fontSize: 13 }}>
              {entry}
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <span className="section-label label-explain">Key facts</span>
        <pre><code>{`// class is just a function under the hood
typeof Dog === 'function'  // true

// __proto__ is the live link (avoid in production, use for learning)
dog.__proto__ === Dog.prototype  // true

// Safe way to check prototype
Object.getPrototypeOf(dog) === Dog.prototype  // true

// Own property vs inherited
Object.hasOwn(dog, 'name')   // true  (set in constructor)
Object.hasOwn(dog, 'speak')  // false (on prototype)
'speak' in dog               // true  (found on prototype chain)

// instanceof walks the chain
dog instanceof Dog    // true
dog instanceof Animal // true
dog instanceof Object // true`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "JavaScript uses prototypal inheritance — every object has a hidden [[Prototype]] link to another object.
          When you access a property, the engine walks up that chain until it finds it or reaches null.
          Constructor functions and classes both set this up: instances of Dog share methods from Dog.prototype,
          which itself inherits from Animal.prototype. Classes are just syntactic sugar over this mechanism —
          typeof Dog is still 'function'.
          The key operations are Object.create to set the prototype, instanceof to walk the chain, and
          Object.hasOwn to check own properties vs inherited ones. In practice I use class syntax because it's
          clearer and handles the constructor chain via super. I wouldn't reach for it often in React — composition
          and hooks replace most inheritance needs — but knowing how the prototype chain works explains how
          Array.prototype.map, Object.prototype.toString, and all built-in methods are actually shared."
        </div>
      </div>
    </div>
  );
}
