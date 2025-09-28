import { Component, OnInit, Renderer2 } from '@angular/core';
import { Router } from '@angular/router';
import { UsersService } from '../services/users.service';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { FieldBox } from '../share/field-box';
import { CommonModule } from '@angular/common';
import { Md5 } from 'ts-md5';

@Component({
  selector: 'app-reset-password',
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.css'
})
export class ResetPassword implements OnInit {

  public form!: FormGroup;
  private fieldBox = new FieldBox;
  public pwdInputType: string = 'password';
  public confirmPwdInputType: string = 'password';
  private isPwdInputTypeText: boolean = false;
  private isConfirmPwdInputTypeText: boolean = false;
  public pwdEyeIconClass: string = 'bi bi-eye text-info me-3 fs-5';
  public confirmPwdEyeIconClass: string = 'bi bi-eye text-info me-3 fs-5';
  private emailAddress: string = '';

  constructor(
    private renderer: Renderer2,
    private formBuilder: FormBuilder,
    private usersService: UsersService,
    private router: Router
  ) {}

  async ngOnInit() {
    this.form = this.formBuilder.group({
      pwd: ['', Validators.required],
      confirmPwd: ['', Validators.required]
    }, { validators: this.passwordMatchValidator() });
     await this.getResetRequested();
  }

  private async getResetRequested() {
    this.emailAddress = this.router.url.split('/')[2];
    var result = await this.usersService.resetRequested(this.emailAddress);
    if(!result.response.resetRequested) {
      this.router.navigate(['pagina-nao-encontrada']);
    } 
  }

  //Foca no campo para digitação quando o usuário clica na caixa do campo
  public inputPasswordFocus() {
    this.renderer.selectRootElement('#password').focus();
  }

  //Valida se o campo foi preenchido
  public validatePassword() {
    const fieldBoxEl = document.getElementById('fieldBox') as HTMLElement;
    const pwdInputEl = document.getElementById('password') as HTMLInputElement;

    if(pwdInputEl.value==='') {
      //Altera a cor da borda do campo para vermelho
      this.fieldBox.changeBoxShadowColor(fieldBoxEl, false);
    } else {
      //Altera a cor da borda do campo para #dce0e8
      this.fieldBox.changeBoxShadowColor(fieldBoxEl, true);
    }
  }

  //Altera o tipo do input do campo de senha, conforme o usuário clica no ícone de olho
  public changePwdInputType() {
    if(this.isPwdInputTypeText == false) {
      this.isPwdInputTypeText = true;
      this.pwdEyeIconClass = 'bi bi-eye-slash text-info me-3 fs-5';
      this.pwdInputType = 'text';
    } else {
      this.pwdEyeIconClass = 'bi bi-eye text-info me-3 fs-5';
      this.isPwdInputTypeText = false;
      this.pwdInputType = 'password';
    }
  }  

  //Foca no campo para digitação quando o usuário clica na caixa do campo
  public inputConfirmPwdFocus() {
    this.renderer.selectRootElement('#confirmPassword').focus();
  }

  //Valida se o campo foi preenchido
  public validateConfirmPwd() {
    const confirmPwdFieldBoxEl = document.getElementById('confirmPasswordFieldBox') as HTMLElement;
    const confirmPwdInputEl = document.getElementById('confirmPassword') as HTMLInputElement;

    if(confirmPwdInputEl.value==='') {
      //Altera a cor da borda do campo para vermelho
      this.fieldBox.changeBoxShadowColor(confirmPwdFieldBoxEl, false);
    } else {
      //Altera a cor da borda do campo para #dce0e8
      this.fieldBox.changeBoxShadowColor(confirmPwdFieldBoxEl, true);
    }
  }

  //Altera o tipo do input do campo de senha, conforme o usuário clica no ícone de olho
  public changeConfirmPwdInputType() {
    if(this.isConfirmPwdInputTypeText == false) {
      this.isConfirmPwdInputTypeText = true;
      this.confirmPwdEyeIconClass = 'bi bi-eye-slash text-info me-3 fs-5';
      this.confirmPwdInputType = 'text';
    } else {
      this.confirmPwdEyeIconClass = 'bi bi-eye text-info me-3 fs-5';
      this.isConfirmPwdInputTypeText = false;
      this.confirmPwdInputType = 'password';
    }
  }

  public passwordMatchValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const password = control.get('pwd');
      const confirmPassword = control.get('confirmPwd');
      
      if (!password || !confirmPassword) {
        return null; // Controls not found, no validation needed
      }

      return password.value === confirmPassword.value ? null : { 'passwordMismatch': true };
    };
  }

  public async resetPassword() {
    const elPassword = document.getElementById('password') as HTMLInputElement;
    const password = Md5.hashStr(elPassword.value);
    const elDivContent = document.getElementById('content') as HTMLElement;
    
    this.removeChildElements(elDivContent);

    //Cria um spinner na tela
    const div = document.createElement('div') as HTMLElement;
    div.setAttribute('class', 'text-center my-5');
    const divSpinner = document.createElement('div') as HTMLElement;
    divSpinner.setAttribute('class', 'spinner-border text-primary');
    divSpinner.setAttribute('role', 'status');
    const span = document.createElement('span');
    span.setAttribute('class', 'sr-only');

    divSpinner.appendChild(span);
    div.appendChild(divSpinner);
    elDivContent.appendChild(div);

    var isNotfraude = await this.isNotFraud();
    
    if(isNotfraude) {
      //Alterar a senha
      var result = await this.usersService.changePassword(this.emailAddress, password);
      switch(result.status) {
        case 200:
          this.removeChildElements(elDivContent);
          this.showSuccessMessage(elDivContent);
          break;
        default:
          this.removeChildElements(elDivContent);
          this.showErrorMessage(elDivContent);
          break;
      }
    } else {
      //Caiu em cenário de possível fraude, exibe mensagem de erro
      this.removeChildElements(elDivContent);
      this.showErrorMessage(elDivContent);
    }
  }

  private removeChildElements(el: HTMLElement) {
    //Remove o formulário da página
    while(el.firstChild) {
      el.removeChild(el.firstChild);
    }
  }

  private showErrorMessage(el: HTMLElement) {
    const card = document.createElement('div') as HTMLElement;
    card.setAttribute('class', 'card shadow');
    const cardBody = document.createElement('div') as HTMLElement;
    cardBody.setAttribute('class', 'card-body');
    const p = document.createElement('p');
    p.setAttribute('class', 'text-danger');
    const node = document.createTextNode('Erro ao tentar redefinir a senha, por favor tente novamente mais tarde');
    p.appendChild(node);
    cardBody.appendChild(p);
    card.appendChild(cardBody);
    el.appendChild(card);
  }

  public showSuccessMessage(el: HTMLElement) {
    const card = document.createElement('div') as HTMLElement;
    card.setAttribute('class', 'card shadow');
    const cardBody = document.createElement('div') as HTMLElement;
    cardBody.setAttribute('class', 'card-body');
    const p = document.createElement('p');
    p.setAttribute('class', 'text-primary');
    const part1 = document.createTextNode('Senha redefinida com sucesso. ');
    const a = document.createElement('a');
    const aTextNode = document.createTextNode('Clique aqui');
    a.appendChild(aTextNode);
    a.href = 'https://pfinances.com.br/app/login';
    const part3 = document.createTextNode(' para realizar login.');
    const span = document.createElement('span') as HTMLElement;
    span.setAttribute('class', 'text-primary');
    span.appendChild(part1);
    const spanPart3 = document.createElement('span');
    spanPart3.appendChild(part3);
    cardBody.appendChild(span);
    cardBody.appendChild(a);
    cardBody.appendChild(spanPart3);
    card.appendChild(cardBody);
    el.appendChild(card);
  }

  private async isNotFraud() {
    var result = await this.usersService.resetRequested(this.emailAddress);

    if(!result.response.resetRequested) {
      return false;
    } else {
      return true;
    }
  }
}
