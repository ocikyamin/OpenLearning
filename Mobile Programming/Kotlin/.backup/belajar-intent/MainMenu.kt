package com.example.loginapp

import android.os.Bundle
import android.widget.TextView
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity


class MainMenu : AppCompatActivity() {
    companion object {
        const val EXTRA_USERNAME = "ex_user"
        const val EXTRA_PASSWORD = "ex_pwd"
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContentView(R.layout.activity_main_menu)

        val nama = intent.getStringExtra(EXTRA_USERNAME)
        val pwd = intent.getStringExtra(EXTRA_PASSWORD)

        findViewById<TextView>(R.id.txtNama).text = "Nama Anda : $nama"
        findViewById<TextView>(R.id.txtPwd).text ="Passwod : $pwd"
    }
}