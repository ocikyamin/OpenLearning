package com.example.loginapp

import android.content.Intent
import android.os.Bundle
import android.widget.Button
import android.widget.EditText
import android.widget.Toast
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {

    // Deklarasi Variable

    private lateinit var editUsername: EditText
    private lateinit var editPassword: EditText
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContentView(R.layout.activity_main)

        findViewById<Button>(R.id.btnLogin).setOnClickListener {
            editUsername = findViewById(R.id.etUsername)
            editPassword = findViewById(R.id.etPassword)


            Toast.makeText(this,"Aku telah di klik", Toast.LENGTH_SHORT).show()
            val bukaMenu = Intent(this, MainMenu::class.java)

            // Dapatlam Inputan
            val username = editUsername.text.toString()
            val password = editPassword.text.toString()
            // Kirim Data

            bukaMenu.putExtra(MainMenu.EXTRA_USERNAME, username)
            bukaMenu.putExtra(MainMenu.EXTRA_PASSWORD, password)
            startActivity(bukaMenu)

        }



    }
}