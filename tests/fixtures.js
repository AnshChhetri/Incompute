import { test as base, expect } from '@playwright/test';

const events = [
  {
    id: 'e2e-workshop',
    title: 'E2E Regression Workshop',
    starts_at: '2099-07-14T09:30:00+05:30',
    end_date: null,
    display_date: '14 July 2099',
    event_type: 'Workshop',
    category: 'Technical',
    status: 'Proposed',
    location: 'Main Lab',
    audience: 'All students',
    description: 'A mock event used by the browser regression suite.',
    event_blog: null,
    date_note: null,
    document_label: null,
    seats_total: 30,
    seats_left: 12,
    deadline: null,
    needs_team: false,
    registration_url: null,
    gallery_url: null,
    is_published: true,
  },
];

const notices = [
  {
    id: 'e2e-notice',
    title: 'E2E Regression Notice',
    posted_on: '2099-06-01',
    category: 'General',
    body: 'A mock notice used by the browser regression suite.',
    attachment_label: null,
    pinned: false,
    expires_on: null,
    status: 'Approved',
    author: 'Test',
    approver: 'Test',
    created_at: '2099-06-01T09:00:00Z',
  },
];

const ideas = [
  {
    id: 'e2e-idea',
    title: 'E2E Regression Idea',
    type: 'Workshop',
    preferred_month: 'July',
    audience: 'All students',
    description: 'A mock idea used by the browser regression suite.',
    status: 'Under review',
    votes: 3,
    wants_to_help: false,
    created_at: '2099-06-01T09:00:00Z',
  },
];

const facultyProfiles = [
  {
    id: 'tm-hod',
    name: 'Dr. Partha Sarathi Chakraborty',
    role: 'Faculty Advisor · Head of School',
    course: 'School of Computer Science & Application',
    bio: 'Faculty profile for browser regression tests.',
    photo_url: '/team/dr-partha.jpg',
    sort_order: 0,
  },
  {
    id: 'tm-faculty-1',
    name: 'Mr. Jyotirmoi Biswakarma',
    role: 'Faculty Advisor · Assistant Professor',
    course: 'School of Computer Application',
    bio: 'Faculty profile for browser regression tests.',
    photo_url: '/team/mr-jyotirmoi.jpg',
    sort_order: 1,
  },
  {
    id: 'tm-aritra',
    name: 'Mr. Aritra Dey',
    role: 'Faculty Advisor · Assistant Professor',
    course: 'School of Computer Science',
    bio: 'Faculty profile for browser regression tests.',
    photo_url: '/team/mr-aritra.jpg',
    sort_order: 2,
  },
  {
    id: 'tm-observer',
    name: 'Mrityunjay Kumar',
    role: 'Faculty Observer',
    course: null,
    bio: null,
    photo_url: null,
    sort_order: 3,
  },
];

const chairContact = { singleton: true, chair_email: 'chair.e2e@example.edu' };
const meetingMinutes = [
  {
    id: 'e2e-meeting',
    meeting_date: '2099-06-01',
    display_date: '1 June 2099',
    meeting_time: '10:00 AM',
    venue: 'Main Lab',
    meeting_type: 'Executive Committee',
    title: 'E2E Member Meeting',
    purpose: 'A mock record for member access tests.',
    decisions: ['Publish the meeting summary.'],
    action_items: [],
    minutes_pdf_label: null,
    minutes_pdf_path: null,
    reviewed_by_advisor: true,
  },
];

async function setAuthSession(page, user) {
  await page.addInitScript((sessionUser) => {
    localStorage.setItem('sb-mock-auth-token', JSON.stringify({
      access_token: 'e2e-access-token',
      token_type: 'bearer',
      expires_in: 3600,
      expires_at: 4102444800,
      refresh_token: 'e2e-refresh-token',
      user: sessionUser,
    }));
  }, user);
}

export const test = base.extend({
  page: async ({ page }, use) => {
    let currentChairEmail = chairContact.chair_email;
    let currentFacultyProfiles = facultyProfiles.map((profile) => ({ ...profile }));
    let currentEvents = events.map((event) => ({ ...event }));
    let currentClubMembers = [];

    await page.route('**/auth/v1/user', async (route) => {
      const accountType = route.request().headers()['x-e2e-account-type'] || 'admin';
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: accountType === 'member' ? 'e2e-member-user' : 'e2e-nonmember-user',
          aud: 'authenticated',
          role: 'authenticated',
          email: accountType === 'member' ? 'member@inspiria.edu.in' : 'visitor@inspiria.edu.in',
          app_metadata: { provider: 'email', providers: ['email'] },
          user_metadata: {},
          created_at: '2099-01-01T00:00:00Z',
        }),
      });
    });

    await page.route('**/functions/v1/admin-member-accounts', async (route) => {
      const request = route.request();
      const input = request.postDataJSON();
      const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
      };

      if (request.method() === 'OPTIONS') {
        await route.fulfill({ status: 204, headers: corsHeaders });
        return;
      }

      if (input.action === 'create') {
        const member = {
          user_id: `member-${currentClubMembers.length + 1}`,
          email: input.email,
          name: input.name,
          department: input.department,
          created_at: '2099-06-01T09:00:00Z',
        };
        currentClubMembers.push(member);
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: corsHeaders,
          body: JSON.stringify({ member, temporaryPassword: 'TempPass123!' }),
        });
        return;
      }

      const memberIndex = currentClubMembers.findIndex((member) => member.user_id === input.userId);
      if (input.action === 'update' && memberIndex !== -1) {
        currentClubMembers[memberIndex] = {
          ...currentClubMembers[memberIndex],
          name: input.name,
          department: input.department,
        };
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: corsHeaders,
          body: JSON.stringify({ member: currentClubMembers[memberIndex] }),
        });
        return;
      }
      if (input.action === 'reset-password' && memberIndex !== -1) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: corsHeaders,
          body: JSON.stringify({ temporaryPassword: 'ResetPass456!' }),
        });
        return;
      }
      if (input.action === 'delete' && memberIndex !== -1) {
        currentClubMembers.splice(memberIndex, 1);
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: corsHeaders,
          body: JSON.stringify({ success: true }),
        });
        return;
      }
      await route.fulfill({
        status: 404,
        contentType: 'application/json',
        headers: corsHeaders,
        body: JSON.stringify({ error: 'Member not found.' }),
      });
    });

    await page.route('**/rest/v1/**', async (route) => {
      const requestUrl = new URL(route.request().url());
      const { pathname } = requestUrl;
      const requestHeaders = route.request().headers();
      const accountType = requestHeaders['x-e2e-account-type'] || 'admin';
      const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
      };

      if (route.request().method() === 'OPTIONS') {
        await route.fulfill({ status: 204, headers: corsHeaders });
        return;
      }

      if (pathname.endsWith('/rpc/vote_event_idea')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: corsHeaders,
          body: '4',
        });
        return;
      }

      if (pathname.endsWith('/rpc/current_user_is_site_admin')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: corsHeaders,
          body: accountType === 'admin' ? 'true' : 'false',
        });
        return;
      }

      if (pathname.endsWith('/site_contact_settings')) {
        if (route.request().method() === 'PATCH') {
          const updates = route.request().postDataJSON();
          currentChairEmail = updates.chair_email;
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            headers: corsHeaders,
            body: JSON.stringify({ singleton: true, chair_email: currentChairEmail }),
          });
          return;
        }
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: corsHeaders,
          body: JSON.stringify([{ singleton: true, chair_email: currentChairEmail }]),
        });
        return;
      }

      if (pathname.endsWith('/faculty_profiles')) {
        const method = route.request().method();
        const idFilter = requestUrl.searchParams.get('id');
        const id = idFilter?.replace(/^eq\./, '');
        if (method === 'POST') {
          const created = route.request().postDataJSON();
          currentFacultyProfiles.push(created);
          await route.fulfill({
            status: 201,
            contentType: 'application/json',
            headers: corsHeaders,
            body: JSON.stringify(created),
          });
          return;
        }
        if (method === 'PATCH') {
          const updates = route.request().postDataJSON();
          currentFacultyProfiles = currentFacultyProfiles.map((profile) =>
            profile.id === id ? { ...profile, ...updates } : profile
          );
          const updated = currentFacultyProfiles.find((profile) => profile.id === id);
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            headers: corsHeaders,
            body: JSON.stringify(updated),
          });
          return;
        }
        if (method === 'DELETE') {
          currentFacultyProfiles = currentFacultyProfiles.filter((profile) => profile.id !== id);
          await route.fulfill({ status: 204, headers: corsHeaders });
          return;
        }
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: corsHeaders,
          body: JSON.stringify(currentFacultyProfiles),
        });
        return;
      }

      if (pathname.endsWith('/club_members')) {
        const method = route.request().method();
        const userId = requestUrl.searchParams.get('user_id')?.replace(/^eq\./, '');
        if (userId) {
          const member = accountType === 'member' && userId === 'e2e-member-user'
            ? { user_id: userId }
            : currentClubMembers.find((item) => item.user_id === userId);
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            headers: corsHeaders,
            body: JSON.stringify(member || null),
          });
          return;
        }
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: corsHeaders,
          body: JSON.stringify(currentClubMembers),
        });
        return;
      }

      if (pathname.endsWith('/meeting_minutes')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: corsHeaders,
          body: JSON.stringify(meetingMinutes),
        });
        return;
      }

      if (pathname.endsWith('/meeting_page_settings')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: corsHeaders,
          body: JSON.stringify({ next_meeting_date: null, note: '' }),
        });
        return;
      }

      if (pathname.endsWith('/events')) {
        const method = route.request().method();
        const id = requestUrl.searchParams.get('id')?.replace(/^eq\./, '');
        if (method === 'POST') {
          const payload = route.request().postDataJSON();
          const created = {
            id: `e2e-event-${currentEvents.length + 1}`,
            ...payload,
            event_blog: payload.event_blog ?? null,
            is_published: payload.status === 'Proposed' || payload.status === 'Held',
          };
          currentEvents.push(created);
          await route.fulfill({
            status: 201,
            contentType: 'application/json',
            headers: corsHeaders,
            body: JSON.stringify(created),
          });
          return;
        }
        if (method === 'PATCH') {
          const payload = route.request().postDataJSON();
          currentEvents = currentEvents.map((event) => {
            if (event.id !== id) return event;
            const updated = { ...event, ...payload };
            if (updated.status === 'Proposed') updated.is_published = true;
            if (updated.status === 'In progress') updated.is_published = false;
            if (updated.status === 'Held') updated.is_published = true;
            return updated;
          });
          const updated = currentEvents.find((event) => event.id === id);
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            headers: corsHeaders,
            body: JSON.stringify(updated),
          });
          return;
        }
        if (method === 'DELETE') {
          currentEvents = currentEvents.filter((event) => event.id !== id);
          await route.fulfill({ status: 204, headers: corsHeaders });
          return;
        }

        const publishedOnly = requestUrl.searchParams.get('is_published') === 'eq.true';
        const matchingEvents = currentEvents.filter((event) =>
          (!id || event.id === id) && (!publishedOnly || event.is_published)
        );
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: corsHeaders,
          body: JSON.stringify(matchingEvents),
        });
        return;
      }

      const rows = pathname.endsWith('/events')
        ? currentEvents
        : pathname.endsWith('/notices')
          ? notices
          : pathname.endsWith('/event_ideas')
            ? ideas
            : [];
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: corsHeaders,
        body: JSON.stringify(rows),
      });
    });

    await use(page);
  },
  authenticatedPage: async ({ page }, use) => {
    await page.setExtraHTTPHeaders({ 'x-e2e-account-type': 'admin' });
    await setAuthSession(page, {
      id: 'e2e-admin-user',
      aud: 'authenticated',
      role: 'authenticated',
      email: 'admin@example.edu',
      app_metadata: { provider: 'email', providers: ['email'] },
      user_metadata: {},
      created_at: '2099-01-01T00:00:00Z',
    });
    await use(page);
  },
  memberPage: async ({ page }, use) => {
    await page.setExtraHTTPHeaders({ 'x-e2e-account-type': 'member' });
    await setAuthSession(page, {
      id: 'e2e-member-user',
      aud: 'authenticated',
      role: 'authenticated',
      email: 'member@inspiria.edu.in',
      app_metadata: { provider: 'email', providers: ['email'] },
      user_metadata: {},
      created_at: '2099-01-01T00:00:00Z',
    });
    await use(page);
  },
  nonMemberPage: async ({ page }, use) => {
    await page.setExtraHTTPHeaders({ 'x-e2e-account-type': 'non-member' });
    await setAuthSession(page, {
      id: 'e2e-nonmember-user',
      aud: 'authenticated',
      role: 'authenticated',
      email: 'visitor@inspiria.edu.in',
      app_metadata: { provider: 'email', providers: ['email'] },
      user_metadata: {},
      created_at: '2099-01-01T00:00:00Z',
    });
    await use(page);
  },
});

export { expect };
