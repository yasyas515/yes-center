import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface StatsResponse {
  labels: string[];
  requestQuotes: { traite: number[]; en_attente: number[] };
  devis: { accepte: number[]; refuse: number[]; envoyee: number[]; transforme_en_facture: number[] };
  factures: { paye: number[]; envoyee: number[] };
  ca: number[];
}

@Injectable({
  providedIn: 'root'
})
export class StatsService {

  statsUrl: string = 'http://localhost:3002/api/stats';

  constructor(private http: HttpClient) { }

  // Récupérer les statistiques
  getStats(year: number): Observable<StatsResponse> {
    return this.http.get<StatsResponse>(`${this.statsUrl}?year=${year}`);
  }
}
