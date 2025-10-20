import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DocumentService {
  docUrl: string = "http://localhost:3002/api/documents";

  constructor(private http: HttpClient) { }

  // Recup tous les documents (devis + factures)
  getAllDocuments() {
    return this.http.get<{ docs: any }>(this.docUrl);
  }
  getDocById(id: any) {
    return this.http.get<{ docObj: any, msg: string }>(`${this.docUrl}/${id}`);
  }
  addDoc(obj: any) {
    return this.http.post<{ msg: string, docSaved: any }>(this.docUrl, obj);
  }
  deleteDocById(id: any) {
    return this.http.delete<{ msg: string }>(`${this.docUrl}/${id}`);
  }
  editDocById(obj: any) {
    return this.http.put<{ doc: any, msg: string }>(this.docUrl, obj);
  }
  getAllQuotes() {
    return this.http.get<{ docs: any, msg: string }>(`${this.docUrl}?type=quote`); //req.query.type en BE
    // return this.http.get<{ quoteDocs: any, msg: string }>(`${this.docUrl}/quotes`); 
  }
  getAllInvoices() {
    return this.http.get<{ docs: any, msg: string }>(`${this.docUrl}?type=invoice`); //req.query.type en BE
    // return this.http.get<{ invoiceDocs: any, msg: string }>(`${this.docUrl}/invoices`); 
  }
  getAllRequestQuotes() {
    return this.http.get<{ docs: any, msg: string }>(`${this.docUrl}?type=requestQuote`); //req.query.type en BE
    // return this.http.get<{ invoiceDocs: any, msg: string }>(`${this.docUrl}/requestQuote`); 
  }
  transferToQuote(payload: any) {
    return this.http.post<{ statuses:any, quote: any; msg: string }>(`${this.docUrl}/transfer-to-quote`, payload);
  }
  transferToInvoice(id: any) {
    return this.http.post<{ quote: any; invoice: any, msg: string }>(`${this.docUrl}/${id}/transfer-to-invoice`, {});
  }
  // envoyer pdf
  sendInvoice(id: any) {
    return this.http.post(`${this.docUrl}/${id}/send`, {});
  }
  sendQuote(id: any) {
    return this.http.post(`${this.docUrl}/${id}/sendQuote`, {});
  }

  //recup devis pdf
  getDocPdf(numero: any) {
  return this.http.get(`${this.docUrl}/${numero}/pdf`, {
    responseType: 'blob'
  });
}


}
