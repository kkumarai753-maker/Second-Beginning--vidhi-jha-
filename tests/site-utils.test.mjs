import test from 'node:test';
import assert from 'node:assert/strict';
import { buildEnquiryLinks, matchesMoment } from '../dist/site-utils.js';

test('WhatsApp enquiry preserves Unicode and punctuation without changing its recipient', () => {
  const link = new URL(buildEnquiryLinks('  विधि & Asha + मित्र  ', 'Learning and new skills').whatsapp);
  assert.equal(link.origin, 'https://wa.me');
  assert.equal(link.pathname, '/919309019127');
  assert.equal([...link.searchParams].length, 1);
  assert.match(link.searchParams.get('text'), /My name is विधि & Asha \+ मित्र\./);
  assert.match(link.searchParams.get('text'), /Learning and new skills/);
});
test('Optional name does not leave a blank introduction in the message', () => {
  const text = new URL(buildEnquiryLinks('   ').whatsapp).searchParams.get('text');
  assert.ok(!text.includes('My name is'));
  assert.ok(text.endsWith('Thank you.'));
});
test('Email uses the same selected interest and the correct community address', () => {
  const url = new URL(buildEnquiryLinks('Asha', 'Wellbeing and inspiration').email);
  assert.equal(url.pathname, 'secondbeginning50plus@gmail.com');
  assert.match(url.searchParams.get('body'), /Wellbeing and inspiration/);
});
test('Category and search are combined, not applied as alternatives', () => {
  assert.equal(matchesMoment('celebrations', 'More light. Diwali celebration', 'celebrations', ' DIWALI '), true);
  assert.equal(matchesMoment('celebrations', 'More light. Diwali celebration', 'conversations', 'diwali'), false);
});
test('Search matches multiple words regardless of case or extra whitespace', () => {
  assert.equal(matchesMoment('conversations', 'Finding Her Voice — October 2026', 'all', 'VOICE   finding'), true);
  assert.equal(matchesMoment('conversations', 'Finding Her Voice', 'all', 'voice cooking'), false);
});
test('Empty searches retain all entries in the selected category', () => {
  assert.equal(matchesMoment('conversations', 'Finding Her Voice', 'all', ' '), true);
  assert.equal(matchesMoment('celebrations', 'Diwali', 'conversations', ''), false);
});
