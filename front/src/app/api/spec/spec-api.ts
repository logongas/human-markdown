import { httpResource } from '@angular/common/http';
import { Injectable } from '@angular/core';

import { apiUrl } from '../api';
import { SpecJson } from './spec.model';

@Injectable({ providedIn: 'root' })
export class SpecApi {
  /** La especificación completa (spec.json) con la «vista» de la persona. */
  getSpec() {
    return httpResource<SpecJson | null>(() => apiUrl('spec.json'));
  }
}
