import { apiRequest } from './api';

function createResourceService(resourcePath) {
  return {
    list(params = {}) {
      return apiRequest(resourcePath, { method: 'GET', params });
    },
    get(id) {
      return apiRequest(`${resourcePath}/${id}`, { method: 'GET' });
    },
    create(payload) {
      return apiRequest(resourcePath, { method: 'POST', body: payload });
    },
    update(id, payload) {
      return apiRequest(`${resourcePath}/${id}`, { method: 'PUT', body: payload });
    },
    remove(id) {
      return apiRequest(`${resourcePath}/${id}`, { method: 'DELETE' });
    },
  };
}

export const courseScheduleService = createResourceService('/course-schedules');
export const taskService = createResourceService('/tasks');
export const campusAgendaService = createResourceService('/campus-agendas');
export const externalAgendaService = createResourceService('/external-agendas');
