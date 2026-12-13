import courses, { Course } from './courses';

export function category(name: string) {
  const value = name.toLowerCase();
  if (/splunk|security|cyber|soc/.test(value)) return 'Cybersecurity';
  if (/data|analytics|science/.test(value)) return 'Data';
  if (/cloud|aws|azure/.test(value)) return 'Cloud';
  if (/stock|option|trading|financial|forex|crypto|charts/.test(value)) return 'Finance';
  if (/photo|video|drone|design/.test(value)) return 'Creative';
  if (/consult/.test(value)) return 'Consulting';
  return 'Development';
}

export type CatalogEntry = Course & { parentId?: number; parentName?: string; duration?: string };
export const catalogEntries: CatalogEntry[] = courses.flatMap(course => [course, ...(course.otherSubCourses || []).map(sub => ({
  id: sub.id, courseName: sub.name, intro: sub.description, description: sub.description,
  image: course.image, price: sub.price, whatToLearn: sub.whatToLearn,
  parentId: course.id, parentName: course.courseName, duration: sub.duration,
}))]);
export const categories = ['All', ...new Set(catalogEntries.map(course => category(course.courseName)))];
export function searchCourses(query: string, filter: string) {
  const text = query.trim().toLowerCase();
  return catalogEntries.filter(course => (filter === 'All' || category(course.courseName) === filter) &&
    [course.courseName, course.intro, course.description, course.parentName, ...course.whatToLearn].join(' ').toLowerCase().includes(text));
}
