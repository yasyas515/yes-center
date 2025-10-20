import { Component, OnInit } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';
import { StatsService, StatsResponse } from '../../services/stats.service';

@Component({
  selector: 'app-dashboard-stats',
  templateUrl: './dashboard-stats.component.html',
  styleUrls: ['./dashboard-stats.component.css']
})
export class DashboardStatsComponent implements OnInit {

  labels: string[] = [];
  barChartData!: ChartData<'bar'>; //interface chartdata de type bar
  lineChartData!: ChartData<'line'>;
  barChartOptions: ChartOptions<'bar'> = { responsive: true };
  lineChartOptions: ChartOptions<'line'> = { responsive: true };

  constructor(private statsSrv: StatsService) {}

  ngOnInit(): void {
    const currentYear = new Date().getFullYear();

    this.statsSrv.getStats(currentYear).subscribe((data: StatsResponse) => {
      this.labels = data.labels;
console.log("here stats", data);

      // Bar chart : volumes
 this.barChartData = {
  labels: data.labels,
  datasets: [
    { label: 'RQ acceptées', data: data.requestQuotes.traite, backgroundColor: 'rgba(54, 162, 235, 0.7)' },
    { label: 'Devis acceptés',  data: data.devis.transforme_en_facture, backgroundColor: 'rgba(153, 102, 255, 0.6)' },
    { label: 'Factures payées', data: data.factures.paye, backgroundColor: 'rgba(255, 159, 64, 0.8)' },
  ]
};


      // Line chart : CA
      this.lineChartData = {
        labels: data.labels,
        datasets: [
          { label: 'Chiffre d\'affaires', data: data.ca, borderColor: 'rgba(99, 132, 255, 1)', backgroundColor: 'rgba(99, 132, 255, 0.15)', fill: true, tension: 0.3 }
        ]
      };
    });
  }
}
