const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
    assertUsername,
    cleanEmail,
    parseDraft,
    parseRegister,
    parseContact,
    parseHost,
    safeUrl,
} = require('./validate');

test('username validation rejects reserved and malformed values', () => {
    assert.equal(assertUsername('alex-dev'), 'alex-dev');
    assert.throws(() => assertUsername('themes'), /reserved/i);
    assert.throws(() => assertUsername('ab'), /3–24/i);
});

test('registration validates email, password, name, and username', () => {
    const result = parseRegister({
        email: '  DEV@Example.COM ',
        password: 'secure123',
        username: 'Dev-Engineer',
        name: '  Alex  ',
    });
    assert.equal(result.email, 'dev@example.com');
    assert.equal(result.username, 'dev-engineer');
    assert.equal(result.name, 'Alex');
});

test('draft URLs use approved protocols and reject credentials', () => {
    assert.equal(safeUrl('https://example.com/project'), 'https://example.com/project');
    assert.equal(safeUrl('javascript:alert(1)'), null);
    assert.throws(() => parseDraft({ resumeUrl: 'ftp://example.com/resume.pdf' }), /http or https/i);
    assert.throws(() => parseDraft({ resumeUrl: 'https://user:pass@example.com/resume' }), /http or https/i);
});

test('contact validation requires consent and valid fields', () => {
    assert.throws(() => parseContact({ name: 'Visitor', email: 'visitor@example.com', message: 'Hello' }), /Consent/i);
    const contact = parseContact({
        name: 'Visitor',
        email: 'visitor@example.com',
        message: 'Hello from the public portfolio.',
        consent: true,
    });
    assert.equal(contact.name, 'Visitor');
    assert.equal(contact.email, 'visitor@example.com');
});

test('host parsing normalizes domains and rejects app hosts', () => {
    assert.equal(parseHost(' https://Portfolio.Example.com:443/work '), 'portfolio.example.com');
    assert.throws(() => parseHost('localhost'), /domain/i);
    assert.equal(cleanEmail(' DEV@Example.com '), 'dev@example.com');
});
