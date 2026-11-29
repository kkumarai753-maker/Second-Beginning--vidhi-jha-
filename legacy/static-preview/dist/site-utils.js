export const CONTACT = Object.freeze({ phone: '919309019127', email: 'secondbeginning50plus@gmail.com' });

export function buildEnquiryLinks(name = '', interest = 'Getting to know the community') {
  const cleanName = String(name).trim().slice(0, 80);
  const body = `Hello Vidhi ji,\n\n${cleanName ? `My name is ${cleanName}. ` : ''}I would love to know more about Second Beginning.\n\nI am interested in: ${interest}.\n\nPlease share the current membership details and upcoming gatherings.\n\nThank you${cleanName ? `,\n${cleanName}` : '.'}`;
  return {
    whatsapp: `https://wa.me/${CONTACT.phone}?text=${encodeURIComponent(body)}`,
    email: `mailto:${CONTACT.email}?subject=${encodeURIComponent('Second Beginning — community enquiry')}&body=${encodeURIComponent(body)}`
  };
}

export function matchesMoment(category, text, selectedCategory = 'all', query = '') {
  const words = String(query).trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const haystack = String(text).toLocaleLowerCase();
  return (selectedCategory === 'all' || category === selectedCategory) && words.every(word => haystack.includes(word));
}
