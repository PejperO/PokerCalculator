package com.example.pokercalculator

import android.annotation.SuppressLint
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.os.Bundle
import android.text.Editable
import android.text.TextWatcher
import android.view.View
import android.widget.Button
import android.widget.Switch
import android.widget.EditText
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import android.graphics.Color

class MainActivity : AppCompatActivity() {

    private val people = mutableListOf<String>()
    private val cost = mutableListOf<Double>()
    private val rebuy = mutableListOf<Int>()
    private var useRebuy = true  // Domyślnie używamy rebuy
    private var rebuyValue = 50

    private lateinit var recyclerView: RecyclerView
    private lateinit var adapter: PlayerAdapter

    @SuppressLint("NotifyDataSetChanged", "UseSwitchCompatOrMaterialCode", "MissingInflatedId")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        val buttonAdd = findViewById<Button>(R.id.buttonAdd)
        val switchRebuy = findViewById<Switch>(R.id.switchRebuy)
        val editTextName = findViewById<EditText>(R.id.editTextName)
        val buttonCalculate = findViewById<Button>(R.id.buttonCalculate)
        val textViewResult = findViewById<TextView>(R.id.textViewResult)
        val editRebuyValue = findViewById<EditText>(R.id.editRebuyValue)
        val headerRebuy = findViewById<TextView>(R.id.headerRebuy)

        headerRebuy.visibility = if (switchRebuy.isChecked) View.VISIBLE else View.GONE

        recyclerView = findViewById(R.id.recyclerViewPlayers)
        adapter = PlayerAdapter(people, cost, rebuy, useRebuy)
        recyclerView.adapter = adapter
        recyclerView.layoutManager = LinearLayoutManager(this)

        buttonAdd.setOnClickListener {
            val name = editTextName.text.toString().trim()

            if (name.isNotEmpty()) {
                people.add(name)
                cost.add(0.0)  // Automatycznie ustawiamy 0.0 dla wyniku
                rebuy.add(0)   // Automatycznie ustawiamy 0 dla rebuy
                adapter.notifyDataSetChanged()
                editTextName.text.clear()
            }
        }

        switchRebuy.setOnCheckedChangeListener { _, isChecked ->
            useRebuy = isChecked
            adapter.setUseRebuy(useRebuy)
            editRebuyValue.visibility = if (useRebuy) View.VISIBLE else View.GONE
            headerRebuy.visibility = if (isChecked) View.VISIBLE else View.GONE
        }

        editRebuyValue.setText(rebuyValue.toString())

        editRebuyValue.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) { }
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) { }
            override fun afterTextChanged(s: Editable?) {
                // Spróbuj sparsować wpisaną liczbę; jeśli nie da się – zostaw starą wartość
                val newValue = s.toString().toIntOrNull()
                if (newValue != null) {
                    rebuyValue = newValue
                    Toast.makeText(
                        this@MainActivity,
                        "Ustawiono rebuy na $rebuyValue",
                        Toast.LENGTH_SHORT
                    ).show()
                }
            }
        })

        buttonCalculate.setOnClickListener {
            // 1) Policz wyniki w groszach, a jeśli rebuy włączony, odejmij opłaty — oryginał pozostaje nietknięty
            val workingCosts = calculateCosts(cost, rebuy, if (useRebuy) rebuyValue else 0)

            // 2) Sprawdź sumę na kopii
            val message = checkValues(workingCosts)
            if (message.isNotEmpty()) {
                val parts = message.split(" ")
                if(parts[2] == "brakuje")
                    textViewResult.setTextColor(Color.RED)
                else
                    textViewResult.setTextColor(Color.GREEN)
                textViewResult.text = message
            } else {
                // 3) Przelicz przelewy na kopii
                val tempTransfers = calculateTransfers(people, workingCosts)
                if(tempTransfers[0] == "Nie ma graczy")
                    textViewResult.setTextColor(Color.RED)
                else
                    textViewResult.setTextColor(Color.WHITE)
                textViewResult.text = tempTransfers.joinToString("\n")
            }
        }

        textViewResult.setOnLongClickListener {
            val clipboard = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
            val clip = ClipData.newPlainText("Szczegóły przelewów", textViewResult.text)
            clipboard.setPrimaryClip(clip)
            Toast.makeText(this, "Skopiowane do schowka", Toast.LENGTH_SHORT).show()
            true
        }
    }
}
