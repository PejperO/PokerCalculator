package com.example.pokercalculator

import android.annotation.SuppressLint
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.EditText
import androidx.core.widget.doAfterTextChanged
import androidx.recyclerview.widget.RecyclerView

class PlayerAdapter(
    private val players: MutableList<String>,
    private val balances: MutableList<Double>,
    private val rebuys: MutableList<Int>,
    private var useRebuy: Boolean  // Nowa zmienna do kontrolowania trybu
) : RecyclerView.Adapter<PlayerAdapter.ViewHolder>() {

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
        val view = LayoutInflater.from(parent.context).inflate(R.layout.player_item, parent, false)
        return ViewHolder(view)
    }

    override fun onBindViewHolder(holder: ViewHolder, position: Int) {
        holder.bind(players[position], balances[position], rebuys[position])
    }

    override fun getItemCount(): Int {
        return players.size
    }

    fun setUseRebuy(newUseRebuy: Boolean) {
        if (useRebuy != newUseRebuy) {
            useRebuy = newUseRebuy
            notifyItemRangeChanged(0, players.size) // Odśwież tylko istniejące elementy
        }
    }

    inner class ViewHolder(itemView: View) : RecyclerView.ViewHolder(itemView) {
        private val editTextPlayerName: EditText = itemView.findViewById(R.id.editTextPlayerName)
        private val editTextPlayerBalance: EditText = itemView.findViewById(R.id.editTextPlayerBalance)
        private val editTextPlayerRebuy: EditText = itemView.findViewById(R.id.editTextPlayerRebuy)

        init {
            // Zapisuj już w trakcie pisania, żeby "Oblicz" liczyło też pole, w którym jest jeszcze kursor.
            // Bez kursora tekst zmienia tylko bind(), np. na "0" po wyłączeniu rebuy, i tego nie zapisuj.
            editTextPlayerBalance.doAfterTextChanged {
                if (editTextPlayerBalance.hasFocus()) {
                    val balanceText = editTextPlayerBalance.text.toString()
                    val balance = balanceText.toDoubleOrNull() ?: 0.0  // Puste pole albo samo "-" czy "." to 0
                    balances[adapterPosition] = balance
                }
            }

            editTextPlayerRebuy.doAfterTextChanged {
                if (editTextPlayerRebuy.hasFocus()) {
                    val rebuyText = editTextPlayerRebuy.text.toString()
                    val rebuy = rebuyText.toIntOrNull() ?: 0
                    rebuys[adapterPosition] = rebuy
                }
            }
        }

        @SuppressLint("SetTextI18n")
        fun bind(player: String, balance: Double, rebuy: Int) {
            editTextPlayerName.setText(player)
            editTextPlayerBalance.setText(balance.toString())

            // Pokazuje lub ukrywa pole rebuy w zależności od trybu
            if (useRebuy) {
                editTextPlayerRebuy.visibility = View.VISIBLE
                editTextPlayerRebuy.setText(rebuy.toString())
            } else {
                editTextPlayerRebuy.visibility = View.GONE
                editTextPlayerRebuy.setText("0") // Ustawienie rebuy na 0
            }
        }
    }
}
