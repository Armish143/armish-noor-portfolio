// Describes each list the dashboard can edit. The Manager page builds its table
// and its form from this, so adding a field here is all it takes to edit it.
//
// Field types: text (default), textarea, url, number, checkbox, image,
// list (comma separated text saved as an array)

const order = { name: 'order', label: 'Order (1 shows first)', type: 'number' };

export const COLLECTIONS = {
  projects: {
    label: 'Projects',
    singular: 'project',
    title: (item) => item.title,
    subtitle: (item) => (item.tech || []).join(', '),
    fields: [
      { name: 'title', label: 'Title', required: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'role', label: 'Your part / what is interesting about it', type: 'textarea' },
      { name: 'tech', label: 'Tech used (comma separated)', type: 'list', placeholder: 'React, Node.js, MongoDB' },
      { name: 'image', label: 'Screenshot', type: 'image' },
      { name: 'github', label: 'GitHub link', type: 'url' },
      { name: 'live', label: 'Live demo link', type: 'url' },
      { name: 'featured', label: 'Show the "Featured" badge', type: 'checkbox' },
      order,
    ],
  },
  skills: {
    label: 'Skills',
    singular: 'skill',
    title: (item) => item.name,
    subtitle: (item) => item.group,
    fields: [
      { name: 'name', label: 'Skill', required: true, placeholder: 'React' },
      { name: 'group', label: 'Group', placeholder: 'Frontend, Backend, Database, Tools' },
      order,
    ],
  },
  experience: {
    label: 'Experience',
    singular: 'experience',
    title: (item) => item.role,
    subtitle: (item) => [item.company, [item.start, item.end].filter(Boolean).join(' – ')].filter(Boolean).join(' · '),
    fields: [
      { name: 'role', label: 'Role', required: true, placeholder: 'MERN Stack Intern' },
      { name: 'company', label: 'Company' },
      { name: 'location', label: 'Location' },
      { name: 'start', label: 'Start', placeholder: 'Feb 2026' },
      { name: 'end', label: 'End', placeholder: 'Mar 2026 or Present' },
      { name: 'description', label: 'What you did', type: 'textarea' },
      order,
    ],
  },
  education: {
    label: 'Education',
    singular: 'education',
    title: (item) => item.degree,
    subtitle: (item) => [item.school, [item.start, item.end].filter(Boolean).join(' – ')].filter(Boolean).join(' · '),
    fields: [
      { name: 'degree', label: 'Degree', required: true },
      { name: 'school', label: 'School / university' },
      { name: 'start', label: 'Start year' },
      { name: 'end', label: 'End year' },
      { name: 'description', label: 'Notes', type: 'textarea' },
      order,
    ],
  },
  certifications: {
    label: 'Certificates',
    singular: 'certificate',
    title: (item) => item.name,
    subtitle: (item) => [item.issuer, item.date].filter(Boolean).join(' · '),
    fields: [
      { name: 'name', label: 'Certificate name', required: true },
      { name: 'issuer', label: 'Issued by' },
      { name: 'date', label: 'Date', placeholder: 'Jul 2026' },
      { name: 'url', label: 'Link to the certificate', type: 'url' },
      order,
    ],
  },
};

// Empty form values for a collection
export const emptyItem = (collection) =>
  Object.fromEntries(
    COLLECTIONS[collection].fields.map((field) => {
      if (field.type === 'checkbox') return [field.name, false];
      if (field.type === 'number') return [field.name, 0];
      return [field.name, ''];
    })
  );

// Saved item -> form values (arrays become comma separated text)
export const toForm = (collection, item) =>
  Object.fromEntries(
    COLLECTIONS[collection].fields.map((field) => {
      const value = item[field.name];
      if (field.type === 'list') return [field.name, (value || []).join(', ')];
      if (field.type === 'checkbox') return [field.name, Boolean(value)];
      return [field.name, value ?? ''];
    })
  );

// Form values -> what the API expects
export const toPayload = (collection, form) =>
  Object.fromEntries(
    COLLECTIONS[collection].fields.map((field) => {
      const value = form[field.name];
      if (field.type === 'list') return [field.name, String(value).split(',').map((s) => s.trim()).filter(Boolean)];
      if (field.type === 'number') return [field.name, Number(value) || 0];
      return [field.name, value];
    })
  );
