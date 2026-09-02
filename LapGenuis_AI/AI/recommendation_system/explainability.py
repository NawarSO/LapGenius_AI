# TODO: improvements (ordering + clarity + use-case awareness)
def generate_explanation(row):
    reasons = []

    # CPU
    cpu_score = row.get("cpu_score_norm", 0)
    if cpu_score > 0.7:
        reasons.append("معالج قوي يضمن أداء سلس في المهام الثقيلة")
    elif cpu_score > 0.4:
        reasons.append("معالج متوسط الأداء يناسب الاستخدام العام")
    #############
    gpu_score = row.get("gpu_score_norm", 0)
    if gpu_score > 0.7:
        reasons.append("بطاقة رسوميات عالية الأداء، مناسبة للألعاب والتصميم")
    elif gpu_score > 0.5:
        reasons.append("بطاقة رسوميات متوسطة تفي بالغرض للألعاب الخفيفة ومهام التصميم البسيطة")
    #############
    ram = row.get("ram_size", 0)
    if ram >= 32:
        reasons.append("سعة ذاكرة وصول عشوائي ممتازة، تضمن تعدد المهام والتعامل مع أحمال العمل الثقيلة")
    elif ram >= 16:
        reasons.append("سعة ذاكرة وصول عشوائي جيدة تناسب معظم التطبيقات الحديثة")
    else:
        reasons.append("سعة ذاكرة وصول عشوائي محدودة، مناسبة للمهام الأساسية")
    #############
    if row.get("storage_type") == "ssd":
        reasons.append("تخزين سريع يحسّن استجابة النظام")
    else:
        reasons.append("تخزين تقليدي قد يؤثر سلباً على سرعة الأداء")
    ############
    price = row.get("price", 0)
    performance = row.get("performance", 0)

    if performance / (price + 1) > 0.05:
        reasons.append("نسبة أداء ممتازة مقابل السعر")
    elif performance / (price + 1) > 0.03:
        reasons.append("قيمة متوازنة مقابل السعر")
    else:
        reasons.append("سعر مرتفع نسبيًا مقابل الأداء")
    ###########
    return reasons