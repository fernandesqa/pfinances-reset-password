import { Injectable } from '@angular/core';
import { Http } from '../share/http';

@Injectable({
  providedIn: 'root'
})
export class UsersService {

  private http = new Http();
  
  public async resetRequested(emailAddress: string): Promise<any> {
    let url = this.http.getApiUrl();
    let result: any;
    url = url + '/reset-requested/'+emailAddress;
    await this.http.noAuthGetData(url).then( (data) => {
      result = data;
    }).catch (error => {
      result = error;
    });

    return result;
  }

  public async changePassword(emailAddress: string, password: string) {
    let url = this.http.getApiUrl();
    let result: any;
    url = url + '/change-password';
    let data = {"emailAddress": emailAddress, "password": password};
    result = await this.http.noAuthPatchData(url, data);
    return result;
  }
}
