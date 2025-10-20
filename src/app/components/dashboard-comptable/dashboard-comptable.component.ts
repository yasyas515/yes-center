import { Component, OnInit } from '@angular/core';
import { DocumentService } from 'src/app/services/document.service';

@Component({
  selector: 'app-dashboard-comptable',
  templateUrl: './dashboard-comptable.component.html',
  styleUrls: ['./dashboard-comptable.component.css']
})
export class DashboardComptableComponent implements OnInit {

  constructor(private dService: DocumentService) { }

  ngOnInit(): void {
   
  }

}
