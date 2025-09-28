import { Injectable } from "@angular/core";
import { environment } from "../../environments/environment.prod";

@Injectable()
export class Http {

    public getApiUrl(): string {
        var url = environment.apiUrl;
        return url;
    }

    //UTILIZAR ESSE MÉTODO COM REQUISIÇÕES GET QUANDO NÃO HÁ NECESSIDADE DE AUTENTICAÇÃO
    async noAuthGetData(url: string) {
        
        const response = await fetch(url, {
            method: "GET",
            mode: "cors",
            cache: "no-cache",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                "x-api-key": environment.secretKey
            },
            redirect: "follow",
            referrerPolicy: "no-referrer"
        });
        
        const responseObj = {status: response.status, response: await response.json()};
        return responseObj;
    }

    //UTILIZAR ESSE MÉTODO EM REQUISIÇÕES PATCH QUANDO NÃO HÁ NECESSIDADE DE AUTENTICAÇÃO
    async noAuthPatchData(url: string, data: {}) {

        const response = await fetch(url, {
            method: "PATCH",
            mode: "cors",
            cache: "no-cache",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                "x-api-key": environment.secretKey
            },
            redirect: "follow",
            referrerPolicy: "no-referrer",
            body: JSON.stringify(data)
        });
        const responseObj = {status: response.status, response: await response.json()}
        return responseObj;
    }
}